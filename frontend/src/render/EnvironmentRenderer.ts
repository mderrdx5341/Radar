/**
 * Рендерер фона: сетка, периметр базы, очистка экрана.
 * @module EnvironmentRenderer
 */

/**
 * Рендерер фона — отрисовывает сетку и периметр базы.
 */
export class EnvironmentRenderer {
    /** Контекст Canvas 2D. */
    private ctx: CanvasRenderingContext2D;

    /**
     * Создаёт EnvironmentRenderer.
     * @param ctx - контекст Canvas 2D.
     */
    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
    }

    /** Очистка экрана. */
    public clearScreen(width: number, height: number): void {
        this.ctx.clearRect(0, 0, width, height);
    }

    /**
     * Отрисовка фоновой тактической сетки (40px ячейка).
     * @param mapWidth - ширина карты.
     * @param mapHeight - высота карты.
     * @param gridSize - размер ячейки (40px).
     */
    public drawGrid(mapWidth: number, mapHeight: number, gridSize: number = 40): void {
        this.ctx.save();
        this.ctx.strokeStyle = '#1b2028'; // Глубокий радарный оттенок
        this.ctx.lineWidth = 1;

        // Вертикальные линии
        for (let x = 0; x <= mapWidth; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, mapHeight); 
            this.ctx.stroke();
        }

        // Горизонтальные линии
        for (let y = 0; y <= mapHeight; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(mapWidth, y);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    /**
     * Отрисовка охраняемого рубежа базы (красная линия на Y=1200).
     * @param mapWidth - ширина карты.
     */
    public drawBasePerimeter(mapWidth: number): void {
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 51, 51, 0.25)'; // Красный рубеж тревоги
        this.ctx.lineWidth = 3;
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, 1200);
        this.ctx.lineTo(mapWidth, 1200);
        this.ctx.stroke();
        
        this.ctx.restore();
    }
}