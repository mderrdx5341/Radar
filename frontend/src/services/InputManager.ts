/**
 * Обработка ввода: клавиатура (WASD, Space, K, L) и мышь (ЛКМ, ПКМ, колёсико).
 * @module InputManager
 */
export class InputManager {
    /** Canvas элемент игры. */
    private canvas: HTMLCanvasElement;
    
    /** Состояние зажатых клавиш (для WASD скроллинга). */
    private keys: Record<string, boolean> = {};
    
    /** Экранная координата X мыши. */
    private mouseX: number = 0;
    /** Экранная координата Y мыши. */
    private mouseY: number = 0;
    
    /** Состояние кнопок мыши (0 - ЛКМ, 1 - Колесико, 2 - ПКМ). */
    private mouseButtons: Record<number, boolean> = {};

    /** Колбэки на разовые нажатия клавиш (Space, K, L). */
    private keyPressListeners: Record<string, () => void> = {};
    /** Колбэки на разовые клики мыши (ЛКМ, ПКМ). */
    private mouseClickListeners: Record<number, (x: number, y: number) => void> = {};
    /** Колбэки на разовое отпускание кнопки мыши. */
    private mouseUpListeners: Record<number, (x: number, y: number) => void> = {};

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.initKeyboardListeners();
        this.initMouseListeners();
    }

    /**
     * Проверяет, зажата ли клавиша (для WASD скроллинга).
     * @param code - код клавиши (KeyW, KeyA и т.д.).
     * @returns true если клавиша зажата.
     */
    public isKeyDown(code: string): boolean {
        return !!this.keys[code];
    }

    /**
     * Проверяет, зажата ли кнопка мыши (для Pan Drag).
     * @param button - номер кнопки (0 - ЛКМ, 1 - Колесико, 2 - ПКМ).
     * @returns true если кнопка зажата.
     */
    public isMouseButtonDown(button: number): boolean {
        return !!this.mouseButtons[button];
    }

    /**
     * Возвращает текущие экранные координаты мыши.
     * @returns объект { x, y }.
     */
    public getMousePosition(): { x: number; y: number } {
        return { x: this.mouseX, y: this.mouseY };
    }

    /**
     * Подписка на разовое нажатие клавиши (Space, K, L).
     * @param code - код клавиши.
     * @param callback - колбэк при нажатии.
     */
    public onKeyPress(code: string, callback: () => void): void {
        this.keyPressListeners[code] = callback;
    }

    /**
     * Подписка на разовый клик мыши (ЛКМ, ПКМ).
     * @param button - номер кнопки (0 - ЛКМ, 2 - ПКМ).
     * @param callback - колбэк с экранными координатами.
     */
    public onMouseClick(button: number, callback: (x: number, y: number) => void): void {
        this.mouseClickListeners[button] = callback;
    }

    /**
     * Инициализация клавиатурных слушателей (KeyW, Space и т.д.).
     * Поддерживает как непрерывное нажатие (keys), так и разовые колбэки.
     */
    private initKeyboardListeners(): void {
        window.addEventListener('keydown', (e: KeyboardEvent) => {
            const code = e.code;
            
            // Если клавиша ещё не была зажата и на неё есть разовый слушатель — вызываем его
            if (!this.keys[code] && this.keyPressListeners[code]) {
                this.keyPressListeners[code]();
            }
            
            this.keys[code] = true;
        });

        window.addEventListener('keyup', (e: KeyboardEvent) => {
            this.keys[e.code] = false;
        });
    }

    /**
     * Подписка на разовое отпускание кнопки мыши.
     * @param button - номер кнопки.
     * @param callback - колбэк с экранными координатами.
     */
    public onMouseUp(button: number, callback: (x: number, y: number) => void): void {
        this.mouseUpListeners[button] = callback;
    }

    /**
     * Инициализация мышиных слушателей (mousedown, mousemove, mouseup, contextmenu).
     * Координаты считываются относительно Canvas.
     */
    private initMouseListeners(): void {
        // Отключаем стандартное контекстное меню браузера при клике ПКМ по игре
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        this.canvas.addEventListener('mousedown', (e: MouseEvent) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.mouseButtons[e.button] = true;

            // Вызываем разовый колбэк клика, если он зарегистрирован
            if (this.mouseClickListeners[e.button]) {
                this.mouseClickListeners[e.button](x, y);
            }
            
            // Предотвращаем дефолтное поведение для колесика мыши (чтобы страница не скроллилась)
            if (e.button === 1) {
                e.preventDefault();
            }
        });

        window.addEventListener('mousemove', (e: MouseEvent) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });

        window.addEventListener('mouseup', (e: MouseEvent) => {
            this.mouseButtons[e.button] = false;

            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            if (this.mouseUpListeners[e.button]) {
                this.mouseUpListeners[e.button](x, y);
            }
        });
    }
}