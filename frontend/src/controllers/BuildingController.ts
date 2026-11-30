import { EntityController } from './EntityController';
import { Building } from '../buildings/Building';

/**
 * Контроллер для зданий инфраструктуры (PowerNode, RepairBay, AmmoDepot, ResourceHarvester).
 * Наследует базовое поведение EntityController без переопределений.
 */
export class BuildingController extends EntityController {
    /** Ссылка на управляемое здание инфраструктуры */
    protected entity: Building;

    /**
     * Создаёт контроллер для указанного здания.
     * @param building - здание инфраструктуры для управления
     */
    constructor(building: Building) {
        super(building);
        this.entity = building;
    }
}
