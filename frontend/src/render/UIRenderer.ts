/**
 * HUD интерфейс: боковая панель телеметрии, магазин, пауза, призрак здания.
 * @module UIRenderer
 */
import type { RenderView } from './RenderView';
import { SidebarRenderer, ShopRenderer, PauseRenderer, GhostRenderer } from './ui';

/**
 * HUD рендерер — координирует все UI элементы.
 */
export class UIRenderer {
/** Контекст Canvas 2D. */
    private ctx: CanvasRenderingContext2D;
/** Боковая панель телеметрии. */
    private sidebar: SidebarRenderer;
/** Магазин зданий. */
    private shop: ShopRenderer;
/** Оверлей паузы. */
    private pauseBanner: PauseRenderer;
/** Призрак здания при размещении. */
    private ghost: GhostRenderer;

/**
 * Создаёт UIRenderer и инициализирует подчинённые рендереры.
 * @param ctx - контекст Canvas 2D.
 */
    constructor(ctx: CanvasRenderingContext2D) {
        this.ctx = ctx;
        this.sidebar = new SidebarRenderer(ctx);
        this.shop = new ShopRenderer(ctx);
        this.pauseBanner = new PauseRenderer(ctx);
        this.ghost = new GhostRenderer(ctx);
    }

/** Боковая панель телеметрии. */
    public drawRightTelemetrySidebar(w: number, h: number, view: RenderView): void {
        this.sidebar.draw(w, h, view);
    }

/** Магазин зданий. */
    public drawShopUI(w: number, h: number, isPaused: boolean): void {
        this.shop.draw(w, h);
    }

/** Оверлей паузы. */
    public drawPauseOverlay(w: number, h: number): void {
        this.pauseBanner.draw(w);
    }

/** Призрак здания при размещении. */
    public drawGhostBuilding(type: string, x: number, y: number): void {
        this.ctx.save();
        this.ghost.draw(type, x, y);
        this.ctx.restore();
    }

/** Плашка имени выделенного объекта. */
    public drawSelectedNameUI(scrWidth: number, name: string): void {
        this.ctx.save();
        this.ctx.fillStyle = '#8b949e';
        this.ctx.font = 'bold 11px monospace';
        this.ctx.textAlign = 'left';
        // Смещено на X = 220, чтобы текст не залезал под левый сайдбар
        this.ctx.fillText(`ВЫБРАН ОБЪЕКТ: ${name}`, 220, 30);
        this.ctx.restore();
    }

/** Счётчик сбитых БПЛА. */
    public drawScoreUI(score: number): void {
        this.ctx.save();
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = 'bold 14px monospace';
        this.ctx.textAlign = 'left';
        // Смещено на X = 220, чтобы текст не залезал под левый сайдбар
        this.ctx.fillText(`СБИТО БПЛА: ${score}`, 220, 50);
        this.ctx.restore();
    }

/** Оверлей проигрыша. */
    public drawGameOverOverlay(w: number, h: number, msg: string): void {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(13, 17, 23, 0.95)';
        this.ctx.fillRect(0, 0, w, h);
        this.ctx.fillStyle = '#f85149';
        this.ctx.font = 'bold 24px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('СБОЙ ИНФРАСТРУКТУРЫ', w / 2, h / 2 - 20);
        this.ctx.fillStyle = '#c9d1d9';
        this.ctx.font = '14px monospace';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(msg, w / 2, h / 2 + 15);
        this.ctx.restore();
    }
}
