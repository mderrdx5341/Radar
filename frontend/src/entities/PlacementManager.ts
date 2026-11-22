/**
 * Менеджер размещения зданий Player.
 * @module PlacementManager
 */

/** Тип здания для размещения. */
export type BuildType = 'RADAR' | 'TURRET' | 'POWER' | 'REPAIR' | 'AMMO_DEPOT';

/**
 * Менеджер размещения — управляет выбором типа здания для строительства.
 */
export class PlacementManager {
    /** Текущий выбранный тип здания (null = отмена). */
    public currentBuildType: BuildType | null = null;

    /**
     * Выбор типа здания для размещения.
     * @param type - тип здания.
     */
    public selectBuilding(type: BuildType): void {
        this.currentBuildType = type;
    }

    /** Отмена размещения здания. */
    public cancelBuilding(): void {
        this.currentBuildType = null;
    }
}