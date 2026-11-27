import { Bird } from '../entities/Bird';

import { SaveManager } from '../managers/SaveManager';
import { AudioManager } from '../managers/AudioManager';
import { ParticleSystem } from '../entities/ParticleSystem';
import type { GameConfig, Pipe, Egg, GroundEnemy } from '../types';
import { COLORS } from '../config/constants';

interface CollisionContext {
  bird: Bird;
  pipes: Pipe[];
  eggs: Egg[];
  enemies: GroundEnemy[];
  saveManager: SaveManager;
  audioManager: AudioManager;
  particleSystem: ParticleSystem;
  config: GameConfig;
  score: number;
  sessionEggs: number;
  sessionFeathers: number;
  isClassicMode: boolean;
  state: string; // 'PLAYING', etc.
  triggerDying: () => void;
  updateScoreUI: (score: number) => void;
  updateEggUI: (eggs: number, feathers: number) => void;
  createScorePopup: (x: number, y: number, text: string, color?: string) => void;
  onPipeCollision: (pipe: Pipe, x: number, y: number, side: 'left' | 'right' | 'top' | 'bottom') => void;
}

export class CollisionSystem {
  constructor() { }

  public checkCollisions(ctx: CollisionContext): {
    score: number;
    sessionEggs: number;
    sessionFeathers: number;
  } {
    const { bird, pipes, eggs, enemies, config } = ctx;
    let { score, sessionEggs, sessionFeathers } = ctx;

    const birdRect = {
      t: bird.y - bird.radius * 0.6,
      b: bird.y + bird.radius * 0.6,
      l: bird.x - bird.radius * 0.6,
      r: bird.x + bird.radius * 0.6,
    };

    // 1. Pipes
    for (let i = 0; i < pipes.length; i++) {
      const pipe = pipes[i];
      const gapBot = pipe.top + config.pipeGap;

      // Collision Check
      if (birdRect.r > pipe.x && birdRect.l < pipe.x + pipe.w) {
        if (birdRect.t < pipe.top || birdRect.b > gapBot) {
          if (bird.isInvulnerable()) {
            // Persistently extend shield while inside ANY part of the pipe
            // 20 frames ensures it lasts until the next collision check
            bird.extendInvulnerability(20);

            // Small visual feedback (no screen shake or big bounce)
            if (Math.random() > 0.8) {
              window.dispatchEvent(
                new CustomEvent('shieldActive', {
                  detail: { x: bird.x, y: bird.y },
                })
              );
            }
          } else {              // Determine impact side for realistic cracks
            let impactSide: 'left' | 'right' | 'top' | 'bottom' = 'left';

            // We check if the bird's center is horizontally within the pipe bounds
            // to decide if it hit the mouth (top/bottom) or the side (left/right).
            const isHInside = bird.x >= pipe.x && bird.x <= pipe.x + pipe.w;

            if (isHInside) {
              // Mouth hit: determine which pipe mouth based on vertical position
              // pipe.top is the bottom mouth of the top pipe
              // gapBot is the top mouth of the bottom pipe
              impactSide = bird.y < pipe.top + config.pipeGap / 2 ? 'top' : 'bottom';
            } else {
              // Side hit
              impactSide = bird.x < pipe.x ? 'left' : 'right';
            }

            const y = bird.y;
            const x = bird.x;
            ctx.onPipeCollision(pipe, x, y, impactSide);
            ctx.triggerDying();
          }
        }
      }

      // Score Pass Logic
      // Check when bird reaches the center of the pipe instead of the end
      if (!pipe.passed && bird.x > pipe.x + pipe.w / 2) {
        pipe.passed = true;
        score++;
        ctx.updateScoreUI(score);
      }
    }

    // 2. Eggs
    for (let i = 0; i < eggs.length; i++) {
      const egg = eggs[i];
      // Simple AABB optimization
      if (
        bird.x + bird.radius + 5 < egg.x - egg.r ||
        bird.x - bird.radius - 5 > egg.x + egg.r
      )
        continue;

      const dx = bird.x - egg.x;
      const dy = bird.y - egg.y;
      if (dx * dx + dy * dy < (bird.radius + egg.r + 5) ** 2) {
        egg.collected = true;

        if (egg.isFeather) {
          sessionFeathers += 1;
          ctx.saveManager.addFeathers(1);
          ctx.audioManager.play('egg');
          ctx.updateEggUI(sessionEggs, sessionFeathers);
          ctx.particleSystem.emit(egg.x, egg.y, 8, '#fbbf24');
          ctx.createScorePopup(egg.x, egg.y, '+1', '#fbbf24');
        } else {
          const addedValue = egg.isBag ? (egg.bagValue || 2) : 1;

          sessionEggs += addedValue;
          ctx.saveManager.addEggs(addedValue);
          ctx.audioManager.play('egg');
          ctx.updateEggUI(sessionEggs, sessionFeathers);
          ctx.particleSystem.emit(egg.x, egg.y, addedValue > 1 ? 16 : 8, COLORS.NEON_GOLD);
          ctx.createScorePopup(egg.x, egg.y, `+${addedValue}`);
        }
      }
    }

    // 3. Enemies
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.dead || (enemy as any).dying) continue;

      const enemyRect = {
        l: enemy.x + 5,
        r: enemy.x + enemy.w - 5,
        t: enemy.y + 5,
        b: enemy.y + enemy.h - 5,
      };

      if (
        birdRect.r > enemyRect.l &&
        birdRect.l < enemyRect.r &&
        birdRect.b > enemyRect.t &&
        birdRect.t < enemyRect.b
      ) {
        // STOMP LOGIC
        // Check if bird is falling (vy > 0)
        const isNotJumpingUp = bird.getVelocity().y > -2;
        const hitTopPart = birdRect.b < enemy.y + enemy.h * 0.8;

        if (isNotJumpingUp && hitTopPart) {
          if (enemy.type === 'dart_bullet' || enemy.type === 'shell') {
            (enemy as any).dying = true;
            (enemy as any).vy = enemy.type === 'dart_bullet' ? -5 : -3;
            enemy.crawlingSpeed = 0;
            sessionEggs += 1;
            ctx.saveManager.addEggs(1);
            ctx.createScorePopup(enemy.x, enemy.y, '+1');
            ctx.audioManager.play('egg');
            ctx.updateEggUI(sessionEggs, sessionFeathers);
          } else if (enemy.type === 'shroomy') {
            const originalH = enemy.h;
            (enemy as any).isSquashed = true;
            enemy.scaleY = 0.2;
            enemy.y += originalH * 0.4;
            enemy.crawlingSpeed = 0;
            setTimeout(() => {
              enemy.dead = true;
            }, 600);
            sessionEggs += 1;
            ctx.saveManager.addEggs(1);
            ctx.createScorePopup(enemy.x, enemy.y, '+1');
            ctx.audioManager.play('egg');
            ctx.updateEggUI(sessionEggs, sessionFeathers);
          }

          bird.extendInvulnerability(60);
          bird.bounce();
          // Dispatch stomp event for specific effects
          window.dispatchEvent(
            new CustomEvent('enemyStomp', {
              detail: { x: enemy.x, y: enemy.y },
            })
          );
          continue;
        }

        if (bird.isInvulnerable()) {
          // Sticky Safety: Don't die inside the enemy if shield just ended
          bird.extendInvulnerability(10);
        } else {
          ctx.triggerDying();
        }
      }
    }

    return { score, sessionEggs, sessionFeathers };
  }
}
