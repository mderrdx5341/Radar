/**
 * Разведсеть роя — хранилище знаний врага о зданиях Player.
 * Наполняется ТОЛЬКО пакетами вернувшихся разведчиков (commitScouting).
 * Рой не видит реальный список зданий — только эту сеть.
 * Зоны опасности живут в RouteManager, здесь они не хранятся.
 * @module Intelligence
 */
import { DiscoveredBuilding } from './DiscoveredBuilding';

/**
 * Разведсеть — единственный источник целей для роя.
 */
export class Intelligence {
/** Известные здания (снимки на момент доклада). */
    private knownBuildings: Array<DiscoveredBuilding> = new Array<DiscoveredBuilding>();

/**
 * Канал 1: выгрузка пакета вернувшегося разведчика.
 * @param batch - снимки, собранные на борту за sortie.
 */
    public commitScouting(batch: Array<DiscoveredBuilding>): void {
        batch.forEach(building => {
            const snapX = Math.round(building.x);
            const snapY = Math.round(building.y);

            const alreadyKnown = this.knownBuildings.some(b => b.x === snapX && b.y === snapY);
            if (!alreadyKnown) {
                this.knownBuildings.push({ x: snapX, y: snapY, name: building.name });
                console.log(`[Разведсеть]: Пакет разведчика — обнаружено здание «${building.name}» в (${snapX}, ${snapY})`);
            }
        });
    }

/**
 * Возвращает известные здания.
 * @returns массив снимков DiscoveredBuilding.
 */
    public getKnownBuildings(): Array<DiscoveredBuilding> {
        return this.knownBuildings;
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
