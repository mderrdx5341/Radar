/**
 * РЛС (радиолокационная станция) Player.
 * Обнаруживает БПЛА в секторе и подсвечивает их для ПВО.
 * @module SimpleRadar
 */
import { SimpleInvader } from '../enemy/drones/SimpleInvader';

/**
 * РЛС — станция обнаружения БПЛА.
 * Сканирует в секторе 90°, обнаруженных БПЛА подсвечивает для всех ПВО.
 */
export class SimpleRadar {
    /** Координата X. */
    public x: number;
    /** Координата Y. */
    public y: number;
    /** Имя РЛС. */
    public name: string;

    /** Базовый радиус обзора (180px). */
    public visionRadius: number = 180;
    /** Текущий радиус обнаружения (зависит от питания). */
    public detectionRadius: number = 180;

    /** Текущий угол антенны (в радианах). Изначально вверх. */
    public currentAngle: number = -Math.PI / 2;

    /** Следует ли за мышью (true при ПКМ). */
    public isTrackingMouse: boolean = false;
    /** Целевой угол (от мыши). */
    public targetAngle: number = -Math.PI / 2;
    /** Подключена к энергоблоку. */
    public isPowered: boolean = true;

    /**
     * Создаёт РЛС.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя.
     */
    constructor(x: number, y: number, name: string) {
        this.x = x;
        this.y = y;
        this.name = name;
    }

    /** Включение следования за мышью. */
    public startTracking(): void {
        this.isTrackingMouse = true;
    }

    /** Выключение следования за мышью. */
    public stopTracking(): void {
        this.isTrackingMouse = false;
    }

    /**
     * Установка целевого направления (от мыши).
     * @param targetX - целевая X.
     * @param targetY - целевая Y.
     */
    public setTargetDirection(targetX: number, targetY: number): void {
        this.targetAngle = Math.atan2(targetY - this.y, targetX - this.x);
        this.isTrackingMouse = true; // <-- ВОТ ЭТОТ ФЛАГ ОЖИВИТ ЗАЖАТИЕ МЫШИ!
    }

    /**
     * Плавный поворот антенны РЛС.
     * @param deltaTime - время с последнего кадра.
     */
    public rotate(deltaTime: number): void {
        if (!this.isPowered) return;

        if (this.isTrackingMouse) {
            let angleDiff = this.targetAngle - this.currentAngle;
            angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
            
            // Скорость доводки приводов РЛС
            const rotationSpeed = 0.002 * deltaTime;
            
            if (Math.abs(angleDiff) > rotationSpeed) {
                this.currentAngle += Math.sign(angleDiff) * rotationSpeed;
            } else {
                // Если антенна догнала целевой угол мышки и кнопка отпущена, 
                // фиксируем направление. Если мышь всё ещё зажата — движение продолжится.
                this.currentAngle = this.targetAngle;
            }
        }

        // Коррекция диапазона радиан [0, 2*PI]
        if (this.currentAngle > Math.PI * 2) this.currentAngle -= Math.PI * 2;
        if (this.currentAngle < 0) this.currentAngle += Math.PI * 2;
    }

    /**
     * Сканирование пространства в секторе 90°.
     * Обнаруженных БПЛА подсвечивает (visibilityTimer = 1000).
     * @param allInvaders - все БПЛА.
     * @param player - Player для регистрации целей.
     */
    public scan(allInvaders: Array<SimpleInvader>, player: any): void {
        if (!this.isPowered) return;
        
        for (let i = 0; i < allInvaders.length; i++) {
            const invader = allInvaders[i];
            if (invader.hp <= 0) continue;

            const dx = invader.x - this.x;
            const dy = invader.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.detectionRadius) {
                const angleToInvader = Math.atan2(dy, dx);
                let angleDiff = angleToInvader - this.currentAngle;
                angleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));

                if (Math.abs(angleDiff) <= Math.PI / 4) {
                    invader.visibilityTimer = 1000;
                    if (player && typeof player.registerDetectedTarget === 'function') {
                        player.registerDetectedTarget(invader);
                    }
                }
            }
        }
    }
}
