/**
 * Управление роем БПЛА: спавн, перестройка маршрутов, респавн.
 * Противник — управляет волнами БПЛА-камикадзе.
 * БПЛА не видят РЛС/ПВО пока по ним не начнут стрелять.
 * При уничтожении передаёт координаты ПВО для перестройки маршрутов.
 */
import { KamikazeDrone } from './drones/KamikazeDrone';
import { Scout } from './drones/Scout';

import { RouteManager } from './routes/RouteManager';
import { SpawnNode } from './routes/SpawnNode';
import { Intelligence } from './intelligence';
import { IAttackable, IExplosionSite, ITargetable } from '../combat';


/**
 * Противник — управляет роем БПЛА-камикадзе.
 * @module Swarm
 */
export class Swarm {
    /** Активные БПЛА-камикадзе. */
    public invaders: Array<KamikazeDrone> = new Array<KamikazeDrone>();
    /** Активные разведчики. */
    public scouts: Array<Scout> = new Array<Scout>();
    /** Разведсеть — единственный источник целей роя (Шаг C). */
    public intelligence: Intelligence = new Intelligence();

    /** Менеджер маршрутизации: точки спавна и обнаруженные опасности. */
    public routeManager: RouteManager;
    /** Точки спавна (бункеры). */
    public spawnNodes: Array<SpawnNode> = new Array<SpawnNode>();

    /** Точки подлёта камикадзе за последний кадр — забирает оркестратор. */
    private pendingExplosions: Array<IExplosionSite> = [];

    constructor() {
        this.routeManager = new RouteManager();
        this.initSwarm();
    }

    /**
     * Инициализация роя: создаёт точки спавна и стартовых БПЛА.
     */
    public initSwarm(): void {
        this.invaders = new Array<KamikazeDrone>();
        this.scouts = new Array<Scout>();
        this.spawnNodes = new Array<SpawnNode>();
        this.intelligence.reset();
        
        this.routeManager.spawnPoints.forEach((spawnX, index) => {
            const node = new SpawnNode(spawnX, -50, index);
            this.spawnNodes.push(node);
        });

        this.spawnNodes.forEach((node) => {
            const invader = new KamikazeDrone(node.x, Math.floor(Math.random() * -300) - 50);
            invader.spawnPointX = node.x; 
            this.invaders.push(invader);

            const scout = new Scout(node.x, Math.floor(Math.random() * -300) - 50);
            this.scouts.push(scout);
        });

        // Стартовые патрульные маршруты разведчиков: на пустой карте — прямые линии вниз
        this.spawnNodes.forEach(node => {
            node.instantPatrolRecalculate(this.routeManager.getDiscoveredHazards());
        });

    }

    /**
    * Отдаёт и очищает накопленные точки подлёта.
    * @returns точки взрыва за последний кадр.
    */
    public takePendingExplosions(): Array<IExplosionSite> {
        const sites = this.pendingExplosions;
        this.pendingExplosions = [];
        return sites;
    }

/**
 * Сводный список воздушных целей для игрока: камикадзе + разведчики.
 * @returns все БПЛА как ITargetable.
 */
    public getCombatTargets(): Array<ITargetable> {
        return [...this.invaders, ...this.scouts];
    }

/**
 * Такт разведки: движение разведчиков, сканирование зданий с
 * накоплением на борту, выгрузка пакетов только у вернувшихся,
 * зоны потерь от сбитых и респавн.
 * @param deltaTime - время с последнего кадра.
 * @param buildings - здания Player (сенсорам нужен список для сканирования).
 */
    public runRecon(deltaTime: number, buildings: Array<IAttackable>): void {
        const hazards = this.routeManager.getDiscoveredHazards();

        for (let i = 0; i < this.scouts.length; i++) {
            const scout = this.scouts[i];
            scout.updateVisibility(deltaTime);

            const parentNodeIdx = this.spawnNodes.findIndex(node => node.x === scout.spawnPointX);
            const parentNode = this.spawnNodes[parentNodeIdx !== -1 ? parentNodeIdx : 0];

            // Сбитый разведчик: пакет гибнет вместе с ним. Рой получает только
            // пятно опасности в точке гибели — координат ПВО разведчик не знает.
            if (scout.hp <= 0) {
                const zoneAdded = this.routeManager.reportLossZone(scout.x, scout.y);

                if (zoneAdded) {
                    // Новое/выросшее пятно меняет географию: пересчёт обоих
                    // маршрутов родной точки — и камикадзе, и патруля разведки
                    parentNode.triggerRecalculate(hazards, this.intelligence.getKnownBuildings());
                    parentNode.instantPatrolRecalculate(hazards);
                }

                scout.attackers = new Array();
                scout.y = Math.floor(Math.random() * -200) - 40;
                scout.x = scout.spawnPointX;
                scout.hp = 60;
                scout.visibilityTimer = 0;
                scout.waypoints = parentNode.getPatrolPathCopy();
                scout.resetSortie();
                continue;
            }

            // Проход завершён: выгрузка пакета в разведсеть и новый заход.
            // Покинувший карту (резервный спуск) считается долетевшим —
            // тоже привозит свои знания.
            if (scout.waypoints.length === 0 || scout.y >= 1200) {
                scout.markRouteComplete(); // Для резервного спуска; для waypoint-маршрута уже true

                if (scout.hasCollected()) {
                    this.intelligence.commitScouting(scout.takeCollected());
                }

                scout.y = Math.floor(Math.random() * -200) - 40;
                scout.x = scout.spawnPointX;
                scout.waypoints = parentNode.getPatrolPathCopy();
                scout.resetSortie();
                continue;
            }

            scout.moveDown();

            // Сканирование окрестности: снимки копятся на борту,
            // разведсеть дрон в полёте не видит
            if (!scout.isRouteComplete) {
                for (const building of buildings) {
                    if (building.isDestroyed) continue;
                    const dx = building.x - scout.x;
                    const dy = building.y - scout.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist <= scout.detectionRadius) {
                        scout.collectSighting({
                            x: Math.round(building.x),
                            y: Math.round(building.y),
                            name: building.name,
                        });
                    }
                }
            }
        }
    }




    /**
     * Центральный тактический апдейт роя БПЛА.
     * Камикадзе работают только по данным разведсети: без докладов
     * разведчиков стоят на точках взлёта.
     * @param deltaTime - время с последнего кадра.
     * @returns количество уничтоженных БПЛА.
     */
    public update(deltaTime: number): number {
        let downedInvadersCount = 0;
        const hazards = this.routeManager.getDiscoveredHazards();
        const knownBuildings = this.intelligence.getKnownBuildings();

        // Перенацеливание: у точки нет цели или её снимок устарел (здание уничтожено)
        this.spawnNodes.forEach(node => {
            const targetStillKnown = node.currentTarget !== null &&
            knownBuildings.some(b => b.x === node.currentTarget!.x && b.y === node.currentTarget!.y);

            if (!targetStillKnown && !node.isSearching) {
                node.triggerRecalculate(hazards, knownBuildings);
            }
        });

        this.spawnNodes.forEach(node => {
            if (node.isSearching) node.processSearchTick(hazards);
        });

        for (let i = 0; i < this.invaders.length; i++) {
            const invader = this.invaders[i];
            invader.updateVisibility(deltaTime);

            const parentNodeIdx = this.spawnNodes.findIndex(node => node.x === invader.spawnPointX);
            const parentNode = this.spawnNodes[parentNodeIdx !== -1 ? parentNodeIdx : 0];

            // Приказ на вылет: у родной точки есть маршрут к разведанной цели
            if (!invader.isLaunched && parentNode.currentTarget && parentNode.getPathCopy().length > 0) {
                invader.isLaunched = true;
                invader.waypoints = parentNode.getPathCopy();
            }

            if (!invader.isLaunched) {
                continue; // Ждёт разведданных на точке взлёта
            }

            const arrived = (invader.waypoints && invader.waypoints.length === 0) || invader.y >= 1200;

            if (arrived) {
                this.pendingExplosions.push({ x: invader.x, y: invader.y });
            } else if (invader.hp <= 0) {
                downedInvadersCount++;

                // Слив координат ПВО в радиоразведку — логика без изменений
                invader.attackers.forEach(attacker => {
                    const beforeCount = hazards.length;
                    this.routeManager.reportHazard(attacker);

                    if (hazards.length > beforeCount) {
                        const idx = this.spawnNodes.findIndex(node => node.x === invader.spawnPointX);
                        if (idx !== -1) {
                            this.spawnNodes[idx].triggerRecalculate(hazards, knownBuildings);
                            this.spawnNodes[idx].instantPatrolRecalculate(hazards);
                        }
                    }
                });
            }

            if (arrived || invader.hp <= 0) {
                invader.attackers = new Array();
                invader.y = Math.floor(Math.random() * -200) - 40;
                invader.x = parentNode.x;
                invader.hp = 100;
                invader.visibilityTimer = 0;
                invader.moveAngle = Math.PI / 2;
                invader.isLaunched = false;   // Вернулся и ждёт нового приказа
                invader.waypoints = new Array();
            } else {
                invader.moveDown();
            }
        }

        return downedInvadersCount;
    }


}
