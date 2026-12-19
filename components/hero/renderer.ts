// One triangle covers the viewport. The fragment program solves the sphere and ring intersections.
export function createScene(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    depth: false,
    antialias: false,
    powerPreference: "low-power",
  });
  if (!gl) return;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  if (
    info &&
    /swiftshader|llvmpipe|software|basic render/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  )
    return;
  const program = gl.createProgram();
  if (!program) return;
  const tex = gl.createTexture();
  function dispose() {
    gl?.deleteProgram(program);
    gl?.deleteTexture(tex);
  }
  for (const [type, code] of [
    [
      gl.VERTEX_SHADER,
      "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}",
    ],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      dispose();
      return;
    }
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return;
  }
  gl.useProgram(program);
  let seed = 37;
  const bytes = Uint8Array.from(
    { length: 65536 },
    () => (seed = (16807 * seed) % 2147483647) % 256,
  );
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.R8,
    256,
    256,
    0,
    gl.RED,
    gl.UNSIGNED_BYTE,
    bytes,
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const [size, aim, time, travel, mode] = [
    "size",
    "aim",
    "time",
    "travel",
    "mode",
  ].map((key) => gl.getUniformLocation(program, key));
  return {
    dispose,
    resize(width: number, height: number, budget: number) {
      const scale = Math.min(
        devicePixelRatio,
        1.35,
        Math.sqrt(budget / (width * height)),
      );
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
    },
    draw(t: number, x: number, y: number, s: number, index: number) {
      gl.uniform1f(time, t);
      gl.uniform2f(aim, x, y);
      gl.uniform1f(travel, s);
      gl.uniform1i(mode, index);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
