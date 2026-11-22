/**
 * Ресурс-шахта Player (не используется в песочнице).
 * Начисляет золото каждые 4 секунды.
 * @module ResourceHarvester
 */
import { SimpleBuilding } from './SimpleBuilding';

/**
 * Ресурс-шахта — генерирует золото (не используется в песочнице).
 */
export class ResourceHarvester extends SimpleBuilding {
    /** Таймер начисления дохода. */
    private incomeTimer: number = 0;
    /** Интервал начисления (4000ms). */
    private readonly incomeInterval: number = 4000;

    /**
     * Создаёт ресурс-шахту.
     * @param x - координата X.
     * @param y - координата Y.
     * @param name - имя (по умолчанию 'Ресурсная шахта').
     */
    constructor(x: number, y: number, name: string = 'Ресурсная шахта') {
        super(x, y, 'HARVESTER', name, 100);
    }

    /**
     * Обновление ресурс-шахты: начисление золота.
     * @param deltaTime - время с последнего кадра.
     * @param gameContext - контекст игры (нужен addGold).
     */
    public update(deltaTime: number, gameContext: any): void {
        if (this.isDestroyed) return;

        this.incomeTimer += deltaTime;
        if (this.incomeTimer >= this.incomeInterval) {
            this.incomeTimer = 0;
            // Колбэк начисления ресурсов в кошелёк главного цикла
            if (gameContext && typeof gameContext.addGold === 'function') {
                gameContext.addGold(15); // +15 золота за тик
            }
        }
    }
}