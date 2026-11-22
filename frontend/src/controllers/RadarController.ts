import { EntityController } from './EntityController';
import { SimpleRadar } from '../entities/SimpleRadar';

/**
 * Контроллер радарной станции (РЛС).
 * Управляет наведением антенны РЛС по курсору мыши и отслеживанием направления луча.
 */
export class RadarController extends EntityController {
    /** Ссылка на управляемую радарную станцию */
    protected entity: SimpleRadar;

    /**
     * Создаёт контроллер для указанной РЛС.
     * @param radar - радарная станция для управления
     */
    constructor(radar: SimpleRadar) {
        super(radar);
        this.entity = radar;
    }

    /**
     * Обработчик ПКМ: наводит антенну РЛС на указанную мировую точку.
     * @param worldX - мировая координата X цели
     * @param worldY - мировая координата Y цели
     */
    public handleRightClick(worldX: number, worldY: number): void {
        if (this.entity) {
            this.entity.setTargetDirection(worldX, worldY);
        }
    }

    /**
     * Покадровый обработчик движения мыши: удерживает антенну РЛС нацеленной на курсор.
     * @param worldX - мировая координата X курсора
     * @param worldY - мировая координата Y курсора
     * @param isMouseDown - флаг зажатия кнопки мыши
     */
    public handleMouseMove(worldX: number, worldY: number, isMouseDown: boolean): void {
        if (isMouseDown && this.entity) {
            this.entity.setTargetDirection(worldX, worldY);
        }
    }

    /**
     * Сброс состояния РЛС при снятии выделения: прекращает отслеживание мыши.
     */
    public onDeselect(): void {
        if (this.entity) {
            this.entity.stopTracking();
        }
    }
}
