// Select the .cursor image
const cursorImg = document.querySelector('.cursor');

let lastX = null;
let currentTilt = 0;
let targetTilt = 0;
let straightenAnimFrame = null;

// Keep track of current cursor image (open/close)
let cursorIsClosed = false;
const cursorOpenSrc = '/cursor/wii-open.png';
const cursorCloseSrc = '/cursor/wii-cursor.png';

// Swap cursor image
function setCursorClosed(closed) {
  if (closed !== cursorIsClosed) {
    cursorImg.src = closed ? cursorCloseSrc : cursorOpenSrc;
    cursorIsClosed = closed;
  }
}

function applyTransform(tilt) {
  cursorImg.style.transform = `translate(-40%, -40%) rotate(${tilt}deg)`;
}

function animateStraighten() {
  if (Math.abs(currentTilt) < 0.5) {
    currentTilt = 0;
    applyTransform(currentTilt);
    straightenAnimFrame = null;
    return;
  }
  // Move a fraction of the way toward 0 each frame for smoothness
  currentTilt *= 0.75;
  applyTransform(currentTilt);
  straightenAnimFrame = requestAnimationFrame(animateStraighten);
}

// Helper to check if element or its ancestors have data-hover
function findHoverElementAt(x, y) {
  let el = document.elementFromPoint(x, y);
  while (el) {
    if (el.hasAttribute && el.hasAttribute('data-hover')) {
      return el;
    }
    el = el.parentElement;
  }
  return null;
}

// Hide the default cursor is already done in CSS, so just move the image
if (cursorImg) {
  document.addEventListener('mousemove', (e) => {
    cursorImg.style.position = 'fixed';
    cursorImg.style.left = `${e.clientX}px`;
    cursorImg.style.top = `${e.clientY}px`;
    cursorImg.style.pointerEvents = 'none'; // Let clicks through the image
    cursorImg.style.zIndex = 1000;

    let tilt = 0;
    if (lastX !== null) {
      const dx = e.clientX - lastX;
      // Limit tilt to a reasonable range, e.g. max 30 degrees in either direction
      const maxTilt = 60;
      // Scale the tilt for motion, you can adjust sensitivity
      tilt = Math.max(Math.min(dx, maxTilt), -maxTilt);
    }
    lastX = e.clientX;

    currentTilt = tilt;
    applyTransform(currentTilt);

    // Stop the straighten animation if the cursor is moving
    if (straightenAnimFrame !== null) {
      cancelAnimationFrame(straightenAnimFrame);
      straightenAnimFrame = null;
    }

    // Start straightening after a short pause
    clearTimeout(cursorImg._straightenTimeout);
    cursorImg._straightenTimeout = setTimeout(() => {
      if (straightenAnimFrame === null) animateStraighten();
    }, 80);

    // Handle cursor image swap based on hover
    const hoverEl = findHoverElementAt(e.clientX, e.clientY);
    setCursorClosed(!!hoverEl);
  });
}
