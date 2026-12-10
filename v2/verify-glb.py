"""Check the two original GLBs before installing them in the development room."""
import io
import json
from pathlib import Path
import struct
import sys

from PIL import Image


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify(path):
    data = path.read_bytes()
    magic, version, total = struct.unpack_from("<4sII", data)
    require((magic, version, total) == (b"glTF", 2, len(data)), "Invalid GLB header")
    length, kind = struct.unpack_from("<I4s", data, 12)
    require(kind == b"JSON", "Missing glTF metadata")
    model = json.loads(data[20:20 + length])
    bin_length, bin_kind = struct.unpack_from("<I4s", data, 20 + length)
    require(bin_kind == b"BIN\0", "Missing embedded geometry")
    buffer = memoryview(data)[28 + length:28 + length + bin_length]

    def view_bytes(index):
        view = model["bufferViews"][index]
        offset = view.get("byteOffset", 0)
        segment = buffer[offset:offset + view["byteLength"]]
        require(len(segment) == view["byteLength"], "Truncated buffer view")
        return view, segment

    def accessor(index):
        item = model["accessors"][index]
        view, segment = view_bytes(item["bufferView"])
        width = {"SCALAR": 1, "VEC4": 4, "MAT4": 16}[item["type"]]
        fmt = struct.Struct("<" + {5121: "B", 5123: "H", 5125: "I", 5126: "f"}[item["componentType"]] * width)
        stride = view.get("byteStride", fmt.size)
        offset = item.get("byteOffset", 0)
        return [fmt.unpack_from(segment, offset + i * stride) for i in range(item["count"])]

    require(len(model["skins"]) == 1, "Expected one humanoid skin")
    skin = model["skins"][0]
    joints = [model["nodes"][i]["name"].split(":")[-1] for i in skin["joints"]]
    require(len(set(joints)) == len(joints), "Duplicate joints")
    bind = accessor(skin["inverseBindMatrices"])
    require(len(bind) == len(joints), "Missing inverse bind matrices")
    vertices = triangles = 0
    influenced = set()
    for node in model["nodes"]:
        if "mesh" not in node:
            continue
        require(node.get("skin") == 0, "Unskinned character mesh")
        for primitive in model["meshes"][node["mesh"]]["primitives"]:
            attrs = primitive["attributes"]
            indices = accessor(attrs["JOINTS_0"])
            weights = accessor(attrs["WEIGHTS_0"])
            count = model["accessors"][attrs["POSITION"]]["count"]
            require(len(indices) == len(weights) == count, "Skinning count mismatch")
            for ids, values in zip(indices, weights):
                require(all(index < len(joints) for index in ids), "Out-of-range joint")
                require(all(0 <= weight <= 1 for weight in values) and abs(sum(values) - 1) < .001,
                        "Invalid vertex weights")
                influenced.update(index for index, weight in zip(ids, values) if weight > 0)
            faces = accessor(primitive["indices"])
            require(all(index < count for (index,) in faces), "Out-of-range vertex")
            require(len(faces) % 3 == 0 and primitive.get("mode", 4) == 4, "Expected indexed triangles")
            vertices += count
            triangles += len(faces) // 3

    images = []
    for image in model["images"]:
        _, contents = view_bytes(image["bufferView"])
        with Image.open(io.BytesIO(contents)) as decoded:
            decoded.load()
            images.append(f"{decoded.format} {decoded.width}x{decoded.height}")
    require(vertices > 0 and len(images) == 3, "Missing mesh or embedded textures")
    for material in model["materials"]:
        pbr = material["pbrMetallicRoughness"]
        for ref in [pbr["baseColorTexture"], pbr["metallicRoughnessTexture"], material["normalTexture"]]:
            require(model["textures"][ref["index"]]["source"] < len(images), "Invalid texture binding")
    print(f"{path.name}: {vertices:,} vertices, {triangles:,} triangles, {len(joints)} joints "
          f"({len(influenced)} weighted), {' / '.join(images)}, {len(model.get('animations', []))} clips")
    return joints


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python verify-glb.py sofia.glb ismail.glb")
    require(verify(Path(sys.argv[1])) == verify(Path(sys.argv[2])), "Joint lists differ")
