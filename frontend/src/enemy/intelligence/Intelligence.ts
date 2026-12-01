/**
 * Разведсеть роя — хранилище знаний врага о зданиях Player.
 * Наполняется докладами разведчиков, синхронизируется оркестратором
 * после взрывов. Рой не видит реальный список зданий — только эту сеть.
 * @module Intelligence
 */

/** Снимок здания в разведсети. */
import { DiscoveredBuilding } from './DiscoveredBuilding';

/**
 * Разведсеть — единственный источник целей для роя.
 */
export class Intelligence {
/** Известные здания (снимки на момент доклада). */
    private knownBuildings: Array<DiscoveredBuilding> = new Array<DiscoveredBuilding>();

/**
 * Возвращает известные здания.
 * @returns массив снимков DiscoveredBuilding.
 */
    public getKnownBuildings(): Array<DiscoveredBuilding> {
        return this.knownBuildings;
    }

/**
 * Доклад разведчика: здание замечено.
 * Координаты округляются — дедупликация как в reportHazard.
 * @param building - обнаруженное здание (достаточно { x, y, name }).
 */
    public reportBuilding(building: { x: number; y: number; name: string }): void {
        const snapX = Math.round(building.x);
        const snapY = Math.round(building.y);

        const alreadyKnown = this.knownBuildings.some(b => b.x === snapX && b.y === snapY);
        if (!alreadyKnown) {
            this.knownBuildings.push({ x: snapX, y: snapY, name: building.name });
            console.log(`[Разведсеть]: Доклад — обнаружено здание «${building.name}» в (${snapX}, ${snapY})`);
        }
    }

/**
 * Забывание уничтоженных зданий — вызывается оркестратором
 * со списком разрушенных из processExplosions.
 * @param destroyed - здания, чьё HP упало до нуля.
 */
    public forgetBuildings(destroyed: Array<{ x: number; y: number; name: string }>): void {
        destroyed.forEach(building => {
            const snapX = Math.round(building.x);
            const snapY = Math.round(building.y);

            const beforeCount = this.knownBuildings.length;
            this.knownBuildings = this.knownBuildings.filter(b => !(b.x === snapX && b.y === snapY));

            if (this.knownBuildings.length < beforeCount) {
                console.log(`[Разведсеть]: Сведения о «${building.name}» устарели — цель уничтожена.`);
            }
        });
    }

/** Полный сброс сети (новая сессия). */
    public reset(): void {
        this.knownBuildings = [];
    }
}
