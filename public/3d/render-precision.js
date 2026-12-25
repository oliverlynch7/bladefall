// Three, raw WebGL and deferred effects must use the same projection.
(function (root) {
  function depthTarget(gl, webgl2, width, height) {
    if (webgl2 && gl.DEPTH_COMPONENT24 != null) {
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, width, height);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) return 24;
    }
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    return 16;
  }

  // Keep custom close views, dialogue and the first-person near field intact.
  // For chase cameras, budget precision for the visible backdrop, capped by
  // both distance to the actor and the room's original clipping allowance.
  function fit(P, eye, p, obstruction, bits) {
    const n = P[14] / (P[10] - 1),
      f = P[14] / (P[10] + 1);
    if (!eye || !p || !(f > n && n > 0)) return;
    const range = Math.hypot(eye.x - p.x, eye.y - p.y - 32, eye.z - p.z);
    const reach = Math.min(f * 0.65, Math.max(1000, range * 4));
    // At distance z, perspective depth steps are about z² / (near * 2^bits).
    const target = (reach * reach) / (0.007 * (2 ** bits - 1));
    const limit = Math.min(range * 0.135, n * 1.35, 75);
    const near = n + Math.max(0, Math.min(target, limit) - n) * Math.max(0, 1 - (obstruction || 0) * 4);
    if (!(near > n + 0.001 && near < f)) return;
    P[10] = (f + near) / (near - f);
    P[14] = (2 * f * near) / (near - f);
  }
  root.BFDepth = { fit, depthTarget };
})(globalThis);
