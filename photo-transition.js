const waveFragment = `
  precision mediump float;
  varying vec2 uv;
  uniform sampler2D previousImage;
  uniform sampler2D nextImage;
  uniform float progress;

  void main() {
    float phase = uv.y * 9.0 - progress * 5.0;
    float strength = sin(progress * 3.14159);
    float edge = mix(1.24, -0.24, progress);
    float distance = uv.x - edge + sin(phase) * 0.042 * strength;
    float transition = smoothstep(-0.18, 0.18, distance);
    float envelope = (1.0 - smoothstep(0.0, 0.2, abs(distance))) * strength;
    vec2 shift = vec2(cos(phase + distance * 34.0) * 0.016, sin(phase) * 0.006) * envelope;

    vec4 from = texture2D(previousImage, uv + shift);
    vec4 to = texture2D(nextImage, uv - shift * 0.7);
    gl_FragColor = mix(from, to, transition);
  }
`;

function initializePhotoWave() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  canvas.className = 'photo-wave';
  canvas.setAttribute('aria-hidden', 'true');

  const program = gl.createProgram();
  const vertex = `
    attribute vec2 point;
    varying vec2 uv;
    void main() {
      uv = vec2(point.x * 0.5 + 0.5, 0.5 - point.y * 0.5);
      gl_Position = vec4(point, 0.0, 1.0);
    }
  `;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, waveFragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const points = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, points);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const textures = ['previousImage', 'nextImage'].map((name, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, name), index);
    return texture;
  });

  return { canvas, gl, textures, progress: gl.getUniformLocation(program, 'progress') };
}

let photoWave;

function playPhotoWave(previous, next, media, compact) {
  if (!previous.naturalWidth || !next.naturalWidth || !media.clientWidth || !media.clientHeight) return null;
  if (photoWave === undefined) photoWave = initializePhotoWave();
  if (!photoWave || photoWave.gl.isContextLost()) return null;

  const { canvas, gl, textures, progress } = photoWave;
  canvas.width = Math.min(compact ? 600 : 960, Math.round(media.clientWidth * devicePixelRatio));
  canvas.height = Math.max(1, Math.round(canvas.width * media.clientHeight / media.clientWidth));
  gl.viewport(0, 0, canvas.width, canvas.height);

  const frameImage = document.createElement('canvas');
  frameImage.width = canvas.width;
  frameImage.height = canvas.height;
  const context = frameImage.getContext('2d');
  if (!context) return null;
  const background = getComputedStyle(document.documentElement).backgroundColor;

  [previous, next].forEach((image, index) => {
    const fit = image.classList.contains('slide-poster') ? Math.min : Math.max;
    const ratio = fit(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * ratio;
    const height = image.naturalHeight * ratio;
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, textures[index]);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frameImage);
  });

  const duration = compact ? 530 : 650;
  const start = performance.now();
  let frame;

  function stop() {
    cancelAnimationFrame(frame);
    canvas.remove();
  }

  function draw(now) {
    const time = Math.min(1, (now - start) / duration);
    if (time >= 1 || gl.isContextLost()) {
      stop();
      return;
    }
    gl.uniform1f(progress, time * time * (3 - 2 * time));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    frame = requestAnimationFrame(draw);
  }

  media.append(canvas);
  draw(start);
  return stop;
}
