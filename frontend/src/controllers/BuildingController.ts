import { EntityController } from './EntityController';
import { SimpleBuilding } from '../entities/buildings/SimpleBuilding';

/**
 * Контроллер для зданий инфраструктуры (PowerNode, RepairBay, AmmoDepot, ResourceHarvester).
 * Наследует базовое поведение EntityController без переопределений.
 */
export class BuildingController extends EntityController {
    /** Ссылка на управляемое здание инфраструктуры */
    protected entity: SimpleBuilding;

    /**
     * Создаёт контроллер для указанного здания.
     * @param building - здание инфраструктуры для управления
     */
    constructor(building: SimpleBuilding) {
        super(building);
        this.entity = building;
    }
}
