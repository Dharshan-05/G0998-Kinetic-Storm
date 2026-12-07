import { GameState, isPlayingMode } from './state.js';
import { clamp } from './physics.js';

/**
 * Unified Mouse, Touch, and Keyboard Input Controller.
 * Maps pointer/touch coordinates cleanly into 1920x1080 logical space,
 * supports keyboard focus navigation across all menus, and prevents stuck keys.
 */
export class InputController {
  constructor(canvas, renderer, state, callbacks) {
    this.canvas = canvas;
    this.renderer = renderer;
    this.state = state;
    this.callbacks = callbacks;

    this.keys = {
      left: false,
      right: false,
    };

    this.activePointerId = null;
    this.lastHoveredId = null;

    this._onPointerDownBound = (e) => this._onPointerDown(e);
    this._onPointerMoveBound = (e) => this._onPointerMove(e);
    this._onPointerUpBound = (e) => this._onPointerUp(e);
    this._onKeyDownBound = (e) => this._onKeyDown(e);
    this._onKeyUpBound = (e) => this._onKeyUp(e);
    this._onBlurBound = () => this.resetInputs();
    this._onVisibilityBound = () => {
      if (document.hidden) this.resetInputs();
    };

    this._bindEvents();
  }

  resetInputs() {
    this.keys.left = false;
    this.keys.right = false;
    this.activePointerId = null;
    this.state.potentiometer.isDragging = false;
    this.state.ui.activeId = null;
  }

  getAxisInput() {
    return {
      left: this.keys.left,
      right: this.keys.right,
    };
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', this._onPointerDownBound);
    window.addEventListener('pointermove', this._onPointerMoveBound);
    window.addEventListener('pointerup', this._onPointerUpBound);
    window.addEventListener('pointercancel', this._onPointerUpBound);

    window.addEventListener('keydown', this._onKeyDownBound);
    window.addEventListener('keyup', this._onKeyUpBound);
    window.addEventListener('blur', this._onBlurBound);
    document.addEventListener('visibilitychange', this._onVisibilityBound);
  }

  destroy() {
    this.canvas.removeEventListener('pointerdown', this._onPointerDownBound);
    window.removeEventListener('pointermove', this._onPointerMoveBound);
    window.removeEventListener('pointerup', this._onPointerUpBound);
    window.removeEventListener('pointercancel', this._onPointerUpBound);

    window.removeEventListener('keydown', this._onKeyDownBound);
    window.removeEventListener('keyup', this._onKeyUpBound);
    window.removeEventListener('blur', this._onBlurBound);
    document.removeEventListener('visibilitychange', this._onVisibilityBound);
  }

  _isGameplayActive() {
    return (
      isPlayingMode(this.state.mode) &&
      !this.state.winSequence.active &&
      !this.state.loseSequence.active
    );
  }

  _hitTestButton(pt) {
    const btns = this.state.ui.buttons;
    for (let i = btns.length - 1; i >= 0; i--) {
      const b = btns[i];
      if (!b.enabled) continue;
      if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
        return b;
      }
    }
    return null;
  }

  _hitTestPotentiometer(pt) {
    const pot = this.state.potentiometer;
    const dx = pt.x - pot.knobX;
    const dy = pt.y - pot.knobY;
    if (dx * dx + dy * dy <= (pot.knobRadius + 24) ** 2) return true;

    const r = pot.railRect;
    return pt.x >= r.x - 20 && pt.x <= r.x + r.w + 20 && pt.y >= r.y - 20 && pt.y <= r.y + r.h + 20;
  }

  _pointerToPotValue(pt) {
    const r = this.state.potentiometer.railRect;
    return clamp(((pt.x - r.x) / r.w) * 100, 0, 100);
  }

  _moveFocus(delta) {
    const btns = this.state.ui.buttons.filter((b) => b.enabled);
    if (btns.length === 0) return;

    const curIdx = btns.findIndex((b) => b.id === this.state.ui.focusedButtonId);
    const nextIdx =
      curIdx === -1
        ? delta > 0
          ? 0
          : btns.length - 1
        : (curIdx + delta + btns.length) % btns.length;

    this.state.ui.focusedButtonId = btns[nextIdx].id;
    if (this.callbacks.onHover) this.callbacks.onHover();
  }

  _activateFocusedButton() {
    if (!this.state.ui.focusedButtonId) return false;
    const btn = this.state.ui.buttons.find(
      (b) => b.enabled && b.id === this.state.ui.focusedButtonId
    );
    if (!btn) return false;
    this.state.ui.activeId = btn.id;
    this.callbacks.handleAction(btn.action);
    return true;
  }

  _onPointerDown(e) {
    this.callbacks.unlockAudio();
    this.canvas.focus();

    const pt = this.renderer.clientToLogical(e.clientX, e.clientY);

    // 1. Check UI buttons first (including mirror switches, HUD controls, menu buttons)
    const btn = this._hitTestButton(pt);
    if (btn) {
      this.state.ui.activeId = btn.id;
      this.state.ui.focusedButtonId = btn.id;
      this.callbacks.handleAction(btn.action);
      return;
    }

    // 2. Check Potentiometer drag/rail interaction
    if (this._isGameplayActive() && this._hitTestPotentiometer(pt)) {
      this.activePointerId = e.pointerId;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }
      this.state.potentiometer.isDragging = true;
      this.state.potentiometer.pointerTarget = this._pointerToPotValue(pt);
    }
  }

  _onPointerMove(e) {
    const pt = this.renderer.clientToLogical(e.clientX, e.clientY);

    if (this.state.potentiometer.isDragging && e.pointerId === this.activePointerId) {
      this.state.potentiometer.pointerTarget = this._pointerToPotValue(pt);
      this.canvas.style.cursor = 'grabbing';
      return;
    }

    const btn = this._hitTestButton(pt);
    if (btn) {
      if (this.lastHoveredId !== btn.id && this.callbacks.onHover) {
        this.callbacks.onHover();
      }
      this.lastHoveredId = btn.id;
      this.state.ui.hoveredId = btn.id;
      this.canvas.style.cursor = 'pointer';
    } else if (this._isGameplayActive() && this._hitTestPotentiometer(pt)) {
      this.lastHoveredId = 'potentiometer';
      this.state.ui.hoveredId = 'potentiometer';
      this.canvas.style.cursor = 'grab';
    } else {
      this.lastHoveredId = null;
      this.state.ui.hoveredId = null;
      this.canvas.style.cursor = 'default';
    }
  }

  _onPointerUp(e) {
    this.state.ui.activeId = null;
    if (e.pointerId === this.activePointerId) {
      this.state.potentiometer.isDragging = false;
      this.activePointerId = null;
      this.canvas.style.cursor = 'default';
    }
  }

  _onKeyDown(e) {
    this.callbacks.unlockAudio();

    const key = e.key.toLowerCase();
    const inGameplay = this._isGameplayActive();

    if (inGameplay) {
      if (key === 'arrowleft' || key === 'a') {
        this.keys.left = true;
        if (e.key.startsWith('Arrow')) e.preventDefault();
        return;
      }
      if (key === 'arrowright' || key === 'd') {
        this.keys.right = true;
        if (e.key.startsWith('Arrow')) e.preventDefault();
        return;
      }
      if (key === 'q' && !e.repeat) {
        this.callbacks.handleAction('TOGGLE_MIRROR_A');
        return;
      }
      if (key === 'e' && !e.repeat) {
        this.callbacks.handleAction('TOGGLE_MIRROR_B');
        return;
      }
    } else {
      // Menu & overlay keyboard focus navigation
      if ((key === 'arrowdown' || key === 'arrowright' || (key === 'tab' && !e.shiftKey)) && !e.repeat) {
        e.preventDefault();
        this._moveFocus(1);
        return;
      }
      if ((key === 'arrowup' || key === 'arrowleft' || (key === 'tab' && e.shiftKey)) && !e.repeat) {
        e.preventDefault();
        this._moveFocus(-1);
        return;
      }
      if (key === 'enter' && !e.repeat) {
        e.preventDefault();
        if (this._activateFocusedButton()) return;
      }
    }

    if (key === 'r' && !e.repeat) {
      if (
        isPlayingMode(this.state.mode) ||
        this.state.mode === GameState.LEVEL_INTRO ||
        this.state.mode === GameState.PAUSED ||
        this.state.mode === GameState.LOSE ||
        this.state.mode === GameState.WIN
      ) {
        this.callbacks.handleAction('RESTART');
      }
    } else if (key === 'escape' && !e.repeat) {
      if (isPlayingMode(this.state.mode)) {
        this.callbacks.handleAction('PAUSE');
      } else if (this.state.mode === GameState.LEVEL_INTRO) {
        this.callbacks.handleAction('SKIP_INTRO');
      } else if (this.state.mode === GameState.PAUSED) {
        this.callbacks.handleAction('RESUME');
      } else if (
        this.state.mode === GameState.LEVEL_SELECT ||
        this.state.mode === GameState.HOW_TO_PLAY ||
        this.state.mode === GameState.SETTINGS
      ) {
        this.callbacks.handleAction('GO_MENU');
      }
    } else if ((key === ' ' || key === 'enter') && !e.repeat) {
      if (this.state.mode === GameState.LEVEL_INTRO) {
        e.preventDefault();
        this.callbacks.handleAction('SKIP_INTRO');
        return;
      }
      if (key === ' ') {
        e.preventDefault();
        if (this._activateFocusedButton()) return;
        if (this.state.mode === GameState.MENU) {
          this.callbacks.handleAction('START_CURRENT_LEVEL');
        } else if (this.state.mode === GameState.HOW_TO_PLAY) {
          this.callbacks.handleAction('START_CURRENT_LEVEL');
        } else if (this.state.mode === GameState.LOSE) {
          this.callbacks.handleAction('RESTART');
        } else if (this.state.mode === GameState.WIN) {
          this.callbacks.handleAction(this.state.level < 20 ? 'START_NEXT_LEVEL' : 'RESTART');
        }
      }
    }
  }

  _onKeyUp(e) {
    const key = e.key.toLowerCase();
    if (key === 'arrowleft' || key === 'a') {
      this.keys.left = false;
    } else if (key === 'arrowright' || key === 'd') {
      this.keys.right = false;
    }
  }
}
