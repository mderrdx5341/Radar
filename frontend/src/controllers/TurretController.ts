import { EntityController } from './EntityController';
import { Turret } from '../units/Turret';

/**
 * Контроллер батареи ПВО (зенитной турели).
 * Управляет приказом на передислокацию турели по правому клику мыши.
 */
export class TurretController extends EntityController {
    /** Ссылка на управляемую турель ПВО */
    protected entity: Turret;

    /**
     * Создаёт контроллер для указанной турели ПВО.
     * @param turret - турель ПВО для управления
     */
    constructor(turret: Turret) {
        super(turret);
        this.entity = turret;
    }

    /**
     * Обработчик ПКМ: отдаёт турели приказ на передислокацию в указанную точку.
     * @param worldX - мировая координата X точки назначения
     * @param worldY - мировая координата Y точки назначения
     */
    public handleRightClick(worldX: number, worldY: number): void {
        if (this.entity) {
            this.entity.moveTo(worldX, worldY);
        }
    }
}
