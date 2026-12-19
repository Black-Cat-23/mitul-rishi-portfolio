import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
for (const [width, height] of [
  [2160, 1350],
  [850, 1840],
  [1200, 1600],
]) {
  await page.setViewportSize({ width, height });
  for (const mode of [0, 1, 2]) {
    const data = await page.evaluate(
      ({ frag, width, height, mode }) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const gl = canvas.getContext("webgl2", {
          alpha: false,
          preserveDrawingBuffer: true,
        });
        const program = gl.createProgram();
        for (const [type, code] of [
          [
            gl.VERTEX_SHADER,
            "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}",
          ],
          [gl.FRAGMENT_SHADER, frag],
        ]) {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, code);
          gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw Error(gl.getShaderInfoLog(shader));
          gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        gl.useProgram(program);
        let seed = 37;
        const bytes = Uint8Array.from(
          { length: 65536 },
          () => (seed = (16807 * seed) % 2147483647) % 256,
        );
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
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
        gl.uniform2f(gl.getUniformLocation(program, "size"), width, height);
        gl.uniform1i(gl.getUniformLocation(program, "mode"), mode);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        return canvas.toDataURL("image/png").split(",")[1];
      },
      {
        frag: fs.readFileSync("public/observatory.frag", "utf8"),
        width,
        height,
        mode,
      },
    );
    await sharp(Buffer.from(data, "base64"))
      .webp({ quality: 85 })
      .toFile(
        "public/sky" +
          mode +
          (width < 1000 ? "-phone" : width === 1200 ? "-tablet" : "") +
          ".webp",
      );
  }
}
await browser.close();
