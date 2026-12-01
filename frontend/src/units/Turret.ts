/**
 * Турель ПВО Player.
 * Стреляет по обнаруженным БПЛА, поворачивает ствол со скоростью turretRotationSpeed.
 * @module Turret
 */
import { ITargetable, IAttacker, VISIBILITY_TIME } from '../combat';

/**
 * Турель ПВО — зенитная установка для обстрела БПЛА.
 * Поворачивает ствол, стреляет лазером, использует боезапас.
 */
export class Turret implements IAttacker {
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
    public currentTarget: ITargetable | null = null;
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
    /** Огонь по текущей цели уже открыт — цель захвачена и не подлежит пересмотру */
    private isEngaging: boolean = false;
    /** Таймер видимости лазерного луча после выстрела (мс). */
    public firingTimer: number = 0;

    /**
     * Создаёт турель ПВО.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя.
     */
    constructor(x: number, y: number, name: string) {
        this.x = x;
        this.y = y;
        this.name = name;
        this.targetMoveX = x;
        this.targetMoveY = y;
    }

    /**
     * Приказ на передислокацию турели в указанную точку.
     * @param targetX - целевая координата X.
     * @param targetY - целевая координата Y.
     */
    public moveTo(targetX: number, targetY: number): void {
        this.targetMoveX = targetX;
        this.targetMoveY = targetY;
    }

    /**
     * Обновление движения и поворота ствола к цели.
     * Перемещает турель к точке назначения и поворачивает ствол к currentTarget.
     * @param deltaTime - время с последнего кадра.
     */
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

/**
 * Боевой тик: удержание текущей цели, раннее наведение по данным РЛС,
 * захват ближайшей цели, стрельба в attackRange и перезарядка.
 * @param allInvaders - все БПЛА для сканирования.
 * @param deltaTime - время с последнего кадра.
 * @param hasGlobalRadar - есть ли активная РЛС.
 */
    public attack(allInvaders: Array<ITargetable>, deltaTime: number, hasGlobalRadar: boolean): void {
        // Лазер гаснет сам: таймер выстрела тикает вниз каждый кадр
        this.firingTimer = Math.max(0, this.firingTimer - deltaTime);

        const currentMaxCapacity = this.hasPenalty ? 5 : this.magazineSize;
        // Дальность предварительного наведения ствола по данным РЛС
        const trackingRange = 220;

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

        if (this.currentAmmo <= 0) {
            if (this.isSupplied) {
                this.isReloading = true;
            }
            this.currentTarget = null;
            this.isEngaging = false;
            return;
        }

        // 2. Собственное ближнее обнаружение ПВО (45px) и узкий сектор прицела
        for (let i = 0; i < allInvaders.length; i++) {
            const invader = allInvaders[i];
            if (invader.hp <= 0) continue;

            const dx = invader.x - this.x;
            const dy = invader.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.visionRadius) {
                invader.visibilityTimer = VISIBILITY_TIME;
            } else if (dist <= this.attackRange) {
                const targetAngle = Math.atan2(dy, dx);
                let angleDiff = targetAngle - this.currentAngle;
                angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
                if (Math.abs(angleDiff) <= 0.3) {
                    invader.visibilityTimer = VISIBILITY_TIME;
                }
            }
        }

        // 3. Проверка текущей захваченной цели (НЕ бросаем цель, если она жива, видна и в радиусе)
        if (this.currentTarget) {
            const dx = this.currentTarget.x - this.x;
            const dy = this.currentTarget.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const stillVisible = this.currentTarget.isVisible || dist <= this.visionRadius;

            if (this.currentTarget.hp <= 0 || !stillVisible || dist > trackingRange) {
                this.currentTarget = null;
                this.isEngaging = false;
            }
        }

        // 4. Пересмотр ближайшей цели: пока огонь по текущей не открыт — сравниваем каждый тик
        if (!this.currentTarget || !this.isEngaging) {
            let bestTarget: ITargetable | null = null;
            let minDist = Infinity;

            for (let i = 0; i < allInvaders.length; i++) {
                const invader = allInvaders[i];
                if (invader.hp <= 0) continue;

                const dx = invader.x - this.x;
                const dy = invader.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                const isTargetVisible = invader.isVisible || dist <= this.visionRadius;

                if (isTargetVisible && dist <= trackingRange && dist < minDist) {
                    minDist = dist;
                    bestTarget = invader;
                }
            }

            if (bestTarget !== this.currentTarget) {
                // Цель сменилась до открытия огня — прогресс наведения начинаем заново
                this.attackTimer = 0;
            }

            this.currentTarget = bestTarget;
        }

        // 5. Ведение огня (только если цель вошла в боевой радиус attackRange = 70px)
        if (this.currentTarget) {
            this.idleReloadTimer = 0;

            const dx = this.currentTarget.x - this.x;
            const dy = this.currentTarget.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.attackRange) {
                const targetAngle = Math.atan2(dy, dx);
                let fireDiff = targetAngle - this.currentAngle;
                fireDiff = Math.atan2(Math.sin(fireDiff), Math.cos(fireDiff));

                if (Math.abs(fireDiff) <= 0.3) {
                    this.attackTimer += deltaTime;
                    if (this.attackTimer >= this.attackInterval) {
                        this.attackTimer = 0;
                        this.isEngaging = true;
                        this.currentTarget.hp -= 15;
                        this.currentAmmo--;
                        this.firingTimer = 150; // Луч вспыхивает на 150 мс после выстрела

                        if (!this.currentTarget.attackers.includes(this)) {
                            this.currentTarget.attackers.push(this);
                        }

                        if (this.currentAmmo <= 0) {
                            if (this.isSupplied) {
                                this.isReloading = true;
                            }
                            this.currentTarget = null;
                            this.isEngaging = false;
                        }
                    }
                }
            }
        } else {
            // Автоперезарядка неполного магазина в тактическом простое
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
