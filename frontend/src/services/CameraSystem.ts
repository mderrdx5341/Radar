/**
 * Система камеры: скроллинг, преобразование координат экран↔мир.
 * @module CameraSystem
 */
import { InputManager } from './InputManager';

/**
 * Камера — управляет позицией и скроллингом игрового мира 1600x1200.
 */
export class CameraSystem {
    /** Позиция камеры по X. */
    public x: number = 0;
    /** Позиция камеры по Y. */
    public y: number = 0;

    private worldWidth: number;
    private worldHeight: number;
    private camSpeed: number = 7;

    /** Последняя позиция мыши X для Pan Drag. */
    private lastMouseX: number = 0;
    /** Последняя позиция мыши Y для Pan Drag. */
    private lastMouseY: number = 0;

    constructor(worldWidth: number, worldHeight: number, canvasWidth: number, canvasHeight: number) {
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;

        // Стартовая позиция: центрируем по горизонтали и опускаем в самый низ тыла базы
        this.x = (this.worldWidth - canvasWidth) / 2;
        this.y = this.worldHeight - (canvasHeight - 60);
        this.clamp(canvasWidth, canvasHeight);
    }

    /**
     * Ограничивает камеру границами карты 1600x1200.
     * @param canvasWidth - ширина canvas.
     * @param canvasHeight - высота canvas.
     */
    public clamp(canvasWidth: number, canvasHeight: number): void {
        this.x = Math.max(0, Math.min(this.worldWidth - canvasWidth, this.x));
        this.y = Math.max(0, Math.min(this.worldHeight - (canvasHeight - 60), this.y));
    }

    /**
     * Преобразует экранные координаты мыши в мировые координаты карты.
     * @param screenX - координата X на экране.
     * @param screenY - координата Y на экране.
     * @returns координаты X, Y в мире.
     */
    public screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
        return {
            x: screenX + this.x,
            y: screenY + this.y
        };
    }

    /**
     * Обновление положения камеры: WASD скроллинг + Pan Drag колёсиком.
     * @param canvasWidth - ширина canvas.
     * @param canvasHeight - высота canvas.
     * @param input - менеджер ввода.
     * @param isGameOver - флаг конца игры.
     */
    public update(canvasWidth: number, canvasHeight: number, input: InputManager, isGameOver: boolean): void {
        // 1. Скроллинг клавишами WASD (работает всегда, даже на паузе)
        if (input.isKeyDown('KeyW')) this.y -= this.camSpeed;
        if (input.isKeyDown('KeyS')) this.y += this.camSpeed;
        if (input.isKeyDown('KeyA')) this.x -= this.camSpeed;
        if (input.isKeyDown('KeyD')) this.x += this.camSpeed;

        const mousePos = input.getMousePosition();

        // 2. Перетаскивание карты зажатым колёсиком мыши (Pan Drag)
        if (input.isMouseButtonDown(1) && !isGameOver) {
            const dx = mousePos.x - this.lastMouseX;
            const dy = mousePos.y - this.lastMouseY;
            this.x -= dx;
            this.y -= dy;
        }

        // Запоминаем текущие координаты мыши для расчёта дельты на следующем кадре
        this.lastMouseX = mousePos.x;
        this.lastMouseY = mousePos.y;

        // Фиксируем камеру в жестких рамках карты
        this.clamp(canvasWidth, canvasHeight);
    }
}