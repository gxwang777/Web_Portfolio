 // Delta-code each byte lane separately so gzip can exploit adjacent vertices.
export function transformRig(bytes, decode) {
  const header = new DataView(bytes.buffer, bytes.byteOffset);
  const end = 20 + header.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(bytes.subarray(20, end)));
  const payload = end + 8;
  for (const [index, view] of gltf.bufferViews.entries()) {
    const accessor = gltf.accessors.find(a => a.bufferView === index);
    const stride = view.byteStride ?? ({5123:2,5125:4})[accessor?.componentType];
    if (!stride || view.byteLength % stride) throw Error('Unexpected rig layout');
    const start = payload + (view.byteOffset ?? 0);
    const dest = bytes.subarray(start, start + view.byteLength);
    const src = new Uint8Array(dest);
    let k = 0;
    for (let lane = 0; lane < stride; lane++) {
      let previous = 0;
      for (let i = lane; i < src.length; i += stride) {
        if (decode) {
          dest[i] = previous + src[k++];
          previous = dest[i];
        } else {
          dest[k++] = src[i] - previous;
          previous = src[i];
        }
      }
    }
  }
  return bytes;
}
