/**
 * Турель ПВО Player.
 * Стреляет по обнаруженным БПЛА, поворачивает ствол со скоростью turretRotationSpeed.
 * @module SimpleTurret
 */
import { SimpleInvader } from './SimpleInvader';

/**
 * Турель ПВО — зенитная установка для обстрела БПЛА.
 * Поворачивает ствол, стреляет лазером, использует боезапас.
 */
export class SimpleTurret {
    /** Координата X. */
    public x: number;
    /** Координата Y. */
    public y: number;
    /** Имя турели. */
    public name: string;

    /** Дальность обстрела (70px). */
    public readonly attackRange: number = 70;
    /** Внутренний радиус обнаружения (45px). */
    public readonly visionRadius: number = 45;

    /** Текущая цель (БПЛА). */
    public currentTarget: SimpleInvader | null = null;
    /** Текущий угол ствола (в радианах). */
    public currentAngle: number = -Math.PI / 2;

    /** Целевая точка перемещения X. */
    public targetMoveX: number | null = null;
    /** Целевая точка перемещения Y. */
    public targetMoveY: number | null = null;

    /** Размер магазина (10 патронов). */
    public magazineSize: number = 10;
    /** Текущий боезапас. */
    public currentAmmo: number = 10;
    /** Интервал стрельбы (200ms). */
    public attackInterval: number = 200;
    /** Таймер стрельбы. */
    public attackTimer: number = 0;

    /** Идёт ли перезарядка. */
    public isReloading: boolean = false;
    /** Длительность перезарядки (2000ms). */
    public reloadDuration: number = 2000;
    /** Таймер перезарядки. */
    public reloadTimer: number = 0;
    /** Прогресс перезарядки (0-1). */
    public reloadProgress: number = 0;

    /** Таймер автоперезарядки в простое. */
    public idleReloadTimer: number = 0;
    /** Задержка автоперезарядки (3000ms). */
    public readonly idleReloadDelay: number = 3000;

    /** Подключена к AmmoDepot. */
    public isSupplied: boolean = false;
    /** Штраф при переполнении склада. */
    public hasPenalty: boolean = false; 

    constructor(x: number, y: number, name: string) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.targetMoveX = x;
        this.targetMoveY = y;
    }

    public moveTo(targetX: number, targetY: number): void {
        this.targetMoveX = targetX;
        this.targetMoveY = targetY;
    }

    public updateMovement(deltaTime: number): void {
        if (this.targetMoveX !== null && this.targetMoveY !== null) {
            const dx = this.targetMoveX - this.x;
            const dy = this.targetMoveY - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const speed = 4; 

            if (dist > speed) {
                this.x += (dx / dist) * speed;
                this.y += (dy / dist) * speed;
            } else {
                this.x = this.targetMoveX;
                this.y = this.targetMoveY;
            }
        }

        if (this.currentTarget) {
            const dx = this.currentTarget.x - this.x;
            const dy = this.currentTarget.y - this.y;
            const targetAngle = Math.atan2(dy, dx);
            let angleDiff = targetAngle - this.currentAngle;
            angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));

            const rotationSpeed = 0.004 * deltaTime;
            if (Math.abs(angleDiff) > rotationSpeed) {
                this.currentAngle += Math.sign(angleDiff) * rotationSpeed;
            } else {
                this.currentAngle = targetAngle;
            }
        }
    }

    public attack(allInvaders: Array<SimpleInvader>, deltaTime: number, hasGlobalRadar: boolean): void {
        const currentMaxCapacity = this.hasPenalty ? 5 : this.magazineSize;

        // 1. Конвейер дозарядки ленты со Склада боеприпасов
        if (this.isReloading) {
            this.reloadTimer += deltaTime;
            this.reloadProgress = Math.min(1, this.reloadTimer / this.reloadDuration);

            if (this.reloadTimer >= this.reloadDuration) {
                this.isReloading = false;
                this.reloadTimer = 0;
                this.reloadProgress = 0;
                this.idleReloadTimer = 0; 
                this.currentAmmo = this.isSupplied ? currentMaxCapacity : 0;
            }
            return;
        } else {
            this.reloadProgress = 0;
        }

        // ИСПРАВЛЕНО (АВТОНОМНЫЙ ХОД): Пушка БОЛЬШЕ НЕ обнуляет патроны принудительно в Player.ts!
        // Она уходит на дозарядку ТОЛЬКО когда БК реально равен 0 и ТОЛЬКО если есть связь со складом!
        if (this.currentAmmo <= 0) {
            if (this.isSupplied) {
                this.isReloading = true;
            }
            this.currentTarget = null;
            return;
        }

        // 2. Сканирование неба и захват целей
        let bestTarget: SimpleInvader | null = null;
        let minDist = Infinity;

        for (let i = 0; i < allInvaders.length; i++) {
            const invader = allInvaders[i];
            if (invader.hp <= 0) continue;

            const dx = invader.x - this.x;
            const dy = invader.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.visionRadius) {
                invader.visibilityTimer = 1000;
            }

            if (dist <= this.attackRange) {
                const targetAngle = Math.atan2(dy, dx);
                let angleDiff = targetAngle - this.currentAngle;
                angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));

                const isInAttackCone = Math.abs(angleDiff) <= 0.3;
                if (isInAttackCone) {
                    invader.visibilityTimer = 1000;
                }

                const isTargetVisible = invader.isVisible || (dist <= this.visionRadius);
                
                if (isTargetVisible && dist < minDist) {
                    minDist = dist;
                    bestTarget = invader;
                }
            }
        }

        this.currentTarget = bestTarget;

        // 3. Боевой тик или накопление таймера тактического затишья
        if (this.currentTarget) {
            this.idleReloadTimer = 0; 

            const dx = this.currentTarget.x - this.x;
            const dy = this.currentTarget.y - this.y;
            const targetAngle = Math.atan2(dy, dx);
            let fireDiff = targetAngle - this.currentAngle;
            fireDiff = Math.atan2(Math.sin(fireDiff), Math.cos(fireDiff));

            if (Math.abs(fireDiff) <= 0.3) {
                this.attackTimer += deltaTime;
                if (this.attackTimer >= this.attackInterval) {
                    this.attackTimer = 0;
                    this.currentTarget.hp -= 15;
                    this.currentAmmo--;

                    if (!this.currentTarget.attackers.includes(this as any)) {
                        this.currentTarget.attackers.push(this as any);
                    }

                    if (this.currentAmmo <= 0) {
                        if (this.isSupplied) {
                            this.isReloading = true;
                        }
                        this.currentTarget = null;
                    }
                }
            }
        } else {
            if (this.isSupplied) {
                if (this.currentAmmo < currentMaxCapacity) {
                    this.idleReloadTimer += deltaTime;
                    
                    if (this.idleReloadTimer >= this.idleReloadDelay) {
                        this.isReloading = true;
                        this.attackTimer = 0;
                    }
                } else {
                    this.idleReloadTimer = 0; 
                }
            } else {
                this.idleReloadTimer = 0;
            }
        }
    }
}
