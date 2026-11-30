/**
 * Централизованные утилиты для рисования на Canvas 2D.
 * Устраняет дублирование кода между RadarRenderer, TurretRenderer,
 * KamikazeDroneRenderer и BuildingRenderer.
 *
 * @module DrawingUtils
 */
export class DrawingUtils {
    /** Приватный конструктор — класс содержит только статические методы */
    private constructor() {}

    // ------------------------------------------------------------------
    // Конус / сектор (FOV)
    // ------------------------------------------------------------------

    /**
     * Рисует конус обзора или обстрела (FOV).
     * Используется для отрисовки секторов РЛС и турелей ПВО.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X источника
     * @param y - координата Y источника
     * @param radius - дальность конуса
     * @param angle - угол направления (в радианах)
     * @param halfFov - половина угла раскрытия (в радианах)
     * @param fillStyle - стиль заливки
     * @param strokeStyle - стиль обводки
     * @param lineWidth - толщина линии обводки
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
     * Рисует круговую область обнаружения (внутренний радиус турели/радар).
     * Используется для отрисовки зоны видимости ПВО.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус круга
     * @param fillStyle - стиль заливки
     * @param strokeStyle - стиль обводки
     * @param lineWidth - толщина линии обводки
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
     * Рисует полоску здоровья (HP-бар) над сущностью.
     * Красная подложка = потерянное здоровье, зелёный/жёлтый = текущее.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра полоски
     * @param y - координата Y верхней границы полоски
     * @param width - ширина полоски
     * @param height - высота полоски
     * @param currentHp - текущее здоровье
     * @param maxHp - максимальное здоровье
     * @param bgColor - цвет подложки (потерянного здоровья)
     * @param goodColor - цвет при здоровье > 40%
     * @param warnColor - цвет при здоровье <= 40%
     * @param borderColor - цвет рамки
     * @param borderWidth - толщина рамки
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
     * Рисует тактическую рамку выделения из угловых скобок.
     * Используется для подсветки выбранной сущности (ЛКМ).
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param color - цвет рамки
     * @param offset - отступ от центра до углов
     * @param len - длина угловой линии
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
     * Рисует линию ствола пушки или антенны РЛС.
     * Используется для визуализации направления обзора/обстрела.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param angle - угол направления (в радианах)
     * @param length - длина линии
     * @param strokeStyle - стиль обводки
     * @param lineWidth - толщина линии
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
     * Рисует лазерный луч при попадании ствола в цель.
     * Проверяет совпадение углов — если разница <= maxDiff, рисует луч.
     *
     * @param ctx - контекст Canvas 2D
     * @param barrelEndX - координата X конца ствола
     * @param barrelEndY - координата Y конца ствола
     * @param targetX - координата X цели
     * @param targetY - координата Y цели
     * @param activeAngle - текущий угол ствола
     * @param targetAngle - угол на цель
     * @param maxDiff - максимальная разница углов для выстрела (по умолчанию 0.15)
     * @returns true если луч нарисован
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
     * Рисует разрушенное здание — серый круг с красным крестом.
     * Используется для отображения уничтоженных зданий инфраструктуры.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус руин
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
     * Рисует восьмиугольный корпус здания инфраструктуры.
     * Используется для PowerNode, RepairBay, AmmoDepot, ResourceHarvester.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус восьмиугольника
     * @param fillStyle - стиль заливки фона
     * @param strokeStyle - цвет обводки (зависит от типа здания)
     * @param lineWidth - толщина линии обводки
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
     * Рисует текстовую метку под сущностью (название здания).
     *
     * @param ctx - контекст Canvas 2D
     * @param text - текст метки
     * @param x - координата X центра
     * @param y - координата Y (под сущностью)
     * @param font - шрифт (по умолчанию '10px sans-serif')
     * @param color - цвет текста (по умолчанию '#c9d1d9')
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
     * Рисует HUD-текст над сущностью (статус питания, боезапаса, перезарядки).
     * Используется для отображения предупреждений «НЕТ ТОКА», «НЕТ БК», «RELOAD».
     *
     * @param ctx - контекст Canvas 2D
     * @param text - текст HUD-сообщения
     * @param x - координата X центра
     * @param y - координата Y
     * @param color - цвет текста
     * @param fontSize - размер шрифта (по умолчанию 'bold 9px monospace')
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
     * Рисует прогресс-бар перезарядки боезапаса (RELOAD).
     * Жёлтая полоса на красной подложке показывает прогресс дозарядки.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y верхней границы
     * @param width - ширина бара
     * @param height - высота бара
     * @param progress - прогресс от 0.0 до 1.0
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
     * Рисует тело вражеского БПЛА — красный круг с рамкой захвата.
     * Поддерживает pixel snapping для устранения мерцаний при рендеринге.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус дрона
     * @param pixelSnap - включать ли округление координат (по умолчанию false)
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
     * Рисует тактическую квадратную рамку захвата цели вокруг БПЛА.
     * Используется для визуального обозначения цели.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param size - размер стороны квадрата
     * @param pixelSnap - включать ли округление координат (по умолчанию false)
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
    // Квадратное тело сущности
    // ------------------------------------------------------------------

    /**
     * Рисует квадратное тело сущности (радар, турель).
     * Заполненный цвет + обводка.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param size - размер стороны квадрата (по умолчанию 16)
     * @param fillColor - цвет заливки
     * @param strokeColor - цвет обводки
     * @param lineWidth - толщина линии обводки (по умолчанию 1.5)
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
     * Рисует круглую базу — купол РЛС.
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус купола (по умолчанию 12)
     * @param fillColor - цвет заливки
     * @param strokeColor - цвет обводки
     * @param lineWidth - толщина линии обводки (по умолчанию 2)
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
     * Рисует центральное ядро здания инфраструктуры.
     * Цвет ядра зависит от типа здания (синий — PowerNode, зелёный — RepairBay и т.д.).
     *
     * @param ctx - контекст Canvas 2D
     * @param x - координата X центра
     * @param y - координата Y центра
     * @param radius - радиус ядра (по умолчанию 8)
     * @param color - цвет ядра (по умолчанию '#58a6ff')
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
