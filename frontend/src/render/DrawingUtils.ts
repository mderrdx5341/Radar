/**
 * Общие утилиты для рисования на Canvas.
 * Централизованные методы, используемые всеми рендерерами,
 * для устранения дублирования кода.
 */

export class DrawingUtils {
    private constructor() {}

    // ------------------------------------------------------------------
    // Конус / сектор (FOV)
    // ------------------------------------------------------------------

    /**
     * Рисует конус (сектор) от источника в направлении angle.
     */
    public static drawCone(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        angle: number,
        halfFov: number,
        fillStyle: string,
        strokeStyle: string,
        lineWidth: number = 1
    ): void {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, radius, angle - halfFov, angle + halfFov);
        ctx.closePath();
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Круговая область (vision radius)
    // ------------------------------------------------------------------

    /**
     * Рисует круг (внутренний радиус обзора).
     */
    public static drawCircleArea(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        fillStyle: string,
        strokeStyle: string,
        lineWidth: number = 1
    ): void {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = fillStyle;
        ctx.fill();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // HP-бар (полоска здоровья)
    // ------------------------------------------------------------------

    /**
     * Рисует HP-бар над сущностью.
     */
    public static drawHealthBar(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        width: number,
        height: number,
        currentHp: number,
        maxHp: number,
        bgColor: string = '#ff4444',
        goodColor: string = '#39d353',
        warnColor: string = '#f2c744',
        borderColor: string = '#0d1117',
        borderWidth: number = 1
    ): void {
        const barX = x - width / 2;
        const barY = y - height;

        // Подложка потерянного здоровья
        ctx.fillStyle = bgColor;
        ctx.fillRect(barX, barY, width, height);

        // Полоса текущего здоровья
        const hpPercentage = Math.max(0, currentHp / maxHp);
        ctx.fillStyle = hpPercentage > 0.4 ? goodColor : warnColor;
        ctx.fillRect(barX, barY, width * hpPercentage, height);

        // Рамка
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = borderWidth;
        ctx.strokeRect(barX, barY, width, height);
    }

    // ------------------------------------------------------------------
    // Рамка выделения (selection frame)
    // ------------------------------------------------------------------

    /**
     * Рисует тактическую рамку выделения (угловые скобки).
     */
    public static drawSelectionFrame(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        color: string,
        offset: number = 14,
        len: number = 5
    ): void {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        // Левый верхний угол
        ctx.beginPath();
        ctx.moveTo(x - offset, y - offset + len);
        ctx.lineTo(x - offset, y - offset);
        ctx.lineTo(x - offset + len, y - offset);
        ctx.stroke();

        // Правый верхний угол
        ctx.beginPath();
        ctx.moveTo(x + offset, y - offset + len);
        ctx.lineTo(x + offset, y - offset);
        ctx.lineTo(x + offset - len, y - offset);
        ctx.stroke();

        // Левый нижний угол
        ctx.beginPath();
        ctx.moveTo(x - offset, y + offset - len);
        ctx.lineTo(x - offset, y + offset);
        ctx.lineTo(x - offset + len, y + offset);
        ctx.stroke();

        // Правый нижний угол
        ctx.beginPath();
        ctx.moveTo(x + offset, y + offset - len);
        ctx.lineTo(x + offset, y + offset);
        ctx.lineTo(x + offset - len, y + offset);
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Ствол / антенна
    // ------------------------------------------------------------------

    /**
     * Рисует линию ствола/антенны от центра.
     */
    public static drawBar(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        angle: number,
        length: number,
        strokeStyle: string = '#ffffff',
        lineWidth: number = 2
    ): void {
        const endX = x + Math.cos(angle) * length;
        const endY = y + Math.sin(angle) * length;

        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Лазерный луч
    // ------------------------------------------------------------------

    /**
     * Рисует лазерный луч от ствола до цели, если угол совпадает.
     * Возвращает true, если луч нарисован.
     */
    public static drawLaserBeam(
        ctx: CanvasRenderingContext2D,
        barrelEndX: number,
        barrelEndY: number,
        targetX: number,
        targetY: number,
        activeAngle: number,
        targetAngle: number,
        maxDiff: number = 0.15
    ): boolean {
        let fireDiff = targetAngle - activeAngle;
        while (fireDiff < -Math.PI) fireDiff += Math.PI * 2;
        while (fireDiff > Math.PI) fireDiff -= Math.PI * 2;

        if (Math.abs(fireDiff) <= maxDiff) {
            ctx.strokeStyle = '#ff7b72';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(barrelEndX, barrelEndY);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();
            return true;
        }
        return false;
    }

    // ------------------------------------------------------------------
    // Разрушенное здание (руины)
    // ------------------------------------------------------------------

    /**
     * Рисует разрушенное здание (круг с красным крестом).
     */
    public static drawDestroyedBuilding(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number
    ): void {
        ctx.fillStyle = '#21262d';
        ctx.strokeStyle = '#30363d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = '#ff4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 10);
        ctx.lineTo(x + 10, y + 10);
        ctx.moveTo(x + 10, y - 10);
        ctx.lineTo(x - 10, y + 10);
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Восьмиугольное здание
    // ------------------------------------------------------------------

    /**
     * Рисует восьмиугольный корпус здания.
     */
    public static drawOctagonBuilding(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        fillStyle: string,
        strokeStyle: string,
        lineWidth: number = 3
    ): void {
        ctx.fillStyle = fillStyle;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;

        ctx.beginPath();
        const corners = 8;
        for (let i = 0; i < corners; i++) {
            const angle = (i * 2 * Math.PI) / corners;
            const bx = x + Math.cos(angle) * radius;
            const by = y + Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(bx, by);
            } else {
                ctx.lineTo(bx, by);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Текстовая метка (название)
    // ------------------------------------------------------------------

    /**
     * Рисует текстовую метку под сущностью.
     */
    public static drawLabel(
        ctx: CanvasRenderingContext2D,
        text: string,
        x: number,
        y: number,
        font: string = '10px sans-serif',
        color: string = '#c9d1d9'
    ): void {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(text, x, y);
    }

    // ------------------------------------------------------------------
    // HUD-текст (статус)
    // ------------------------------------------------------------------

    /**
     * Рисует HUD-текст над сущностью.
     */
    public static drawHudText(
        ctx: CanvasRenderingContext2D,
        text: string,
        x: number,
        y: number,
        color: string,
        fontSize: string = 'bold 9px monospace'
    ): void {
        ctx.fillStyle = color;
        ctx.font = fontSize;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, x, y);
    }

    // ------------------------------------------------------------------
    // Перезарядка (reload bar)
    // ------------------------------------------------------------------

    /**
     * Рисует прогресс-бар перезарядки.
     */
    public static drawReloadBar(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        width: number,
        height: number,
        progress: number
    ): void {
        const barX = x - width / 2;
        const barY = y;

        // Красная подложка
        ctx.fillStyle = '#ff4444';
        ctx.fillRect(barX, barY, width, height);

        // Жёлтый прогресс
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(barX, barY, width * progress, height);

        // Рамка
        ctx.strokeStyle = '#0d1117';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, width, height);
    }

    // ------------------------------------------------------------------
    // Пуля/точка (invader body)
    // ------------------------------------------------------------------

    /**
     * Рисует тело дрона (круг с рамкой захвата).
     */
    public static drawInvaderBody(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        pixelSnap: boolean = false
    ): void {
        const ix = pixelSnap ? Math.round(x) : x;
        const iy = pixelSnap ? Math.round(y) : y;
        const r = pixelSnap ? Math.round(radius) : radius;

        ctx.fillStyle = '#f85149';
        ctx.beginPath();
        ctx.arc(ix, iy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff7b72';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Рамка захвата цели
    // ------------------------------------------------------------------

    /**
     * Рисует тактическую рамку захвата цели вокруг сущности.
     */
    public static drawCaptureFrame(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        size: number,
        pixelSnap: boolean = false
    ): void {
        const sx = pixelSnap ? Math.round(x - size / 2) : x - size / 2;
        const sy = pixelSnap ? Math.round(y - size / 2) : y - size / 2;

        ctx.strokeStyle = 'rgba(248, 81, 73, 0.6)';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, sy, size, size);
    }

    // ------------------------------------------------------------------
    // Пуля/точка (стандартная сущность)
    // ------------------------------------------------------------------

    /**
     * Рисует квадратное тело сущности (радар, турель).
     */
    public static drawSquareBody(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        size: number = 16,
        fillColor: string,
        strokeColor: string,
        lineWidth: number = 1.5
    ): void {
        ctx.fillStyle = fillColor;
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.strokeRect(x - size / 2, y - size / 2, size, size);
    }

    // ------------------------------------------------------------------
    // Круглая база (радар купол)
    // ------------------------------------------------------------------

    /**
     * Рисует круглую базу (купол радара).
     */
    public static drawRoundBase(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number,
        fillColor: string,
        strokeColor: string,
        lineWidth: number = 2
    ): void {
        ctx.fillStyle = fillColor;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    // ------------------------------------------------------------------
    // Центральное ядро здания
    // ------------------------------------------------------------------

    /**
     * Рисует центральное ядро здания.
     */
    public static drawBuildingCore(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        radius: number = 8,
        color: string = '#58a6ff'
    ): void {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
}
