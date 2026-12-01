/**
 * БПЛА-камикадзе Swarm.
 * Летит к зданиям Player, не видя РЛС/ПВО пока по нему не начнут стрелять.
 * При уничтожении передаёт координаты ПВО для перестройки маршрутов.
 * @module KamikazeDrone
 */
import { Waypoint } from '../routes/Waypoint';
import { ITargetable, IAttacker, TargetType } from '../../combat';

/**
 * Вражеский БПЛА-камикадзе.
 */
export class KamikazeDrone implements ITargetable {
    /** Координата X. */
    public x: number;
    /** Координата Y. */
    public y: number;
    /** Радиус (6px). */
    public radius: number = 6;
    /** Здоровье (100). */
    public hp: number = 100;
    /** Таймер видимости (уменьшается каждый кадр). */
    public visibilityTimer: number = 0;

    /** Точка спавна по оси X (закреплён за бункером). */
    public spawnPointX: number = 0;

    /** Текущий угол движения (в радианах). Изначально вниз (Math.PI / 2). */
    public moveAngle: number = Math.PI / 2;
    // Ограничение на скорость поворота за один кадр (инерция дуги)
    private turnSpeedMax: number = 0.045;
    /** Получен ли приказ на вылет (маршрут построен по разведсети). */
    public isLaunched: boolean = false;

    /** Индивидуальный путевой лист от RouteManager. */
    public waypoints: Waypoint[] = [];

    /** ПВО, которые стреляли по этому БПЛА (передаются при уничтожении). */
    public attackers: Array<IAttacker> = new Array<IAttacker>();

    /**
     * Создаёт БПЛА.
     * @param x - начальная X.
     * @param y - начальная Y.
     */
    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.spawnPointX = x; // Запоминаем родной тактический коридор
        this.waypoints = [];
    }

    public readonly targetType: TargetType = 'DRONE';
    public get isDestroyed(): boolean { return this.hp <= 0; }

    /** Видим ли БПЛА (visibilityTimer > 0). */
    public get isVisible(): boolean {
        return this.visibilityTimer > 0;
    }

    /**
     * Обновление таймера видимости.
     * @param deltaTime - время с последнего кадра.
     */
    public updateVisibility(deltaTime: number): void {
        if (deltaTime <= 0) return;
        this.visibilityTimer = Math.max(0, this.visibilityTimer - deltaTime);
    }

    /**
     * Движение по путевым точкам от RouteManager.
     * Если маршрут пуст — падает строго вниз.
     */
    public moveDown(): void {
        const baseSpeed = 1.5; // Скорость полёта дрона

        // Если у дрона есть построенный маршрут в памяти — летим строго по точкам
        if (this.waypoints && this.waypoints.length > 0) {
            // Берём самую первую путевую точку из списка
            const target = this.waypoints.at(0);
            
            if (target) {
                const dx = target.x - this.x;
                const dy = target.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // ЖЁСТКИЙ ФИКС «НЕВИДИМОЙ СТЕНЫ»: 
                // Увеличиваем радиус перехвата точки с 2px до 6px. 
                // Теперь дрон никогда не проскочит триггер и не застрянет!
                if (distance <= 6) {
                    this.waypoints.shift(); // Удаляем выполненную точку, переключаемся на следующую
                    return;
                }

                // Разворачиваем ствол и вектор движения дрона в направлении текущей точки
                this.moveAngle = Math.atan2(dy, dx);
                this.x += Math.cos(this.moveAngle) * baseSpeed;
                this.y += Math.sin(this.moveAngle) * baseSpeed;
            }
        } else {
            // Если маршрут пуст, плавно падаем строго вниз по умолчанию
            this.x += Math.cos(this.moveAngle) * baseSpeed;
            this.y += Math.sin(this.moveAngle) * baseSpeed;
        }
    }
}