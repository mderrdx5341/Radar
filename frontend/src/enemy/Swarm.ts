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
     * Такт разведки: движение разведчиков, сканирование зданий,
     * доклады в разведсеть, обработка сбитых и респавн.
     * @param deltaTime - время с последнего кадра.
     * @param buildings - здания Player (сенсорам нужен список для сканирования).
     */
    public runRecon(deltaTime: number, buildings: Array<IAttackable>): void {
        const hazards = this.routeManager.getDiscoveredHazards();

        for (let i = 0; i < this.scouts.length; i++) {
            const scout = this.scouts[i];
            scout.updateVisibility(deltaTime);

            // Сбитый разведчик: сливает координаты ПВО и уходит на респавн
            if (scout.hp <= 0) {
                scout.attackers.forEach(attacker => {
                    const beforeCount = hazards.length;
                    this.routeManager.reportHazard(attacker);
                    if (hazards.length > beforeCount) {
                        const idx = this.spawnNodes.findIndex(node => node.x === scout.spawnPointX);
                        if (idx !== -1) this.spawnNodes[idx].triggerRecalculate(hazards, buildings);
                    }
                });

                scout.attackers = new Array();
                scout.y = Math.floor(Math.random() * -200) - 40;
                scout.x = scout.spawnPointX;
                scout.hp = 60;
                scout.visibilityTimer = 0;
                continue;
            }

            // Дошёл до низа карты — уходи наверх и заходи на новый проход
            if (scout.y >= 1200) {
                scout.y = Math.floor(Math.random() * -200) - 40;
                continue;
            }

            scout.moveDown();

            // Сканирование: докладывает каждое здание в радиусе обзора.
            // Дедупликация — внутри разведсети, повторы бесплатны.
            for (const building of buildings) {
                if (building.isDestroyed) continue;
                const dx = building.x - scout.x;
                const dy = building.y - scout.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= scout.detectionRadius) {
                    this.intelligence.reportBuilding(building);
                }
            }
        }
    }

    /**
     * Инициализация стартовых маршрутов для первой волны БПЛА через мгновенный A*.
     * @param playerBuildings - здания Player для построения маршрутов.
     */
    public buildInitialFlightPlans(playerBuildings: Array<IAttackable>): void {
        const hazards = this.routeManager.getDiscoveredHazards();

        if (playerBuildings && playerBuildings.length > 0) {
            this.spawnNodes.forEach(node => {
                node.instantRecalculate(hazards, playerBuildings);
            });
        } else {
            console.log('[ИИ Роя]: На тактической карте нет строений. Навигация переведена в режим ожидания развёртывания базы.');
        }
        
        // Заставляем 10 точек взлёта мгновенно выдать готовые стартовые прямые линии
        this.spawnNodes.forEach(node => {
            node.instantRecalculate(hazards, playerBuildings); // <-- Вызываем мгновенный метод!
        });

        // Теперь в cachedPath ГАРАНТИРОВАННО лежат готовые маршруты, раздаём их первой волне БПЛА
        for (let i = 0; i < this.invaders.length; i++) {
            this.invaders[i].waypoints = this.spawnNodes[i].getPathCopy();
        }
        
        console.log('[Диспетчер Роя]: Стартовая калибровка фиолетовых маршрутов первой волны завершена.');
    }

    /**
     * Центральный тактический апдейт роя БПЛА.
     * Обновляет состояние всех БПЛА, перестраивает маршруты при обнаружении ПВО,
     * обрабатывает уничтоженные здания и респавн дронов.
     * @param deltaTime - время с последнего кадра.
     * @param collisionManager - менеджер столкновений.
     * @param playerBuildings - здания Player.
     * @returns количество уничтоженных БПЛА.
     */
        public update(deltaTime: number, playerBuildings: Array<IAttackable>): number {
        let downedInvadersCount = 0;
        const hazards = this.routeManager.getDiscoveredHazards();

        // СИТУАЦИЯ 2: РЕАКЦИЯ НА ПОЯВЛЕНИЕ / УНИЧТОЖЕНИЕ ЗДАНИЙ (Тактическое перенацеливание волны)
        // Временно подхватываем построенные игроком здания для проверки AoE-взрывов
        this.spawnNodes.forEach(node => {
            const hasLivingTarget = node.currentTargetBuilding && playerBuildings.includes(node.currentTargetBuilding);
            if (!hasLivingTarget && playerBuildings.length > 0 && !node.isSearching) {
                    node.triggerRecalculate(hazards, playerBuildings);
            }
        });

        // Продвигаем покадровые А* вычисления на 150 шагов только для тех точек, которые сейчас думают
        this.spawnNodes.forEach(node => {
            if (node.isSearching) {
                node.processSearchTick(hazards);
            }
        });

        // Движение и логика жизни БПЛА-камикадзе
        for (let i = 0; i < this.invaders.length; i++) {
            const invader = this.invaders[i];
            invader.updateVisibility(deltaTime);

            // Прибытие в конечную точку — знание маршрута самого дрона, не коллизий
            const arrived = (invader.waypoints && invader.waypoints.length === 0) || invader.y >= 1200;

           if (arrived) {
               // Фиксируем точку взрыва ДО сброса дрона — урон нанесёт ExplosionManager
               this.pendingExplosions.push({ x: invader.x, y: invader.y });
           } else if (invader.hp <= 0) {
               downedInvadersCount++;

               // БПЛА сливает координаты пушки в сеть радиоразведки роя
               invader.attackers.forEach(attacker => {
                  const beforeCount = this.routeManager.getDiscoveredHazards().length;
                  this.routeManager.reportHazard(attacker);
                  const afterCount = this.routeManager.getDiscoveredHazards().length;

                  // СИТУАЦИЯ 1: ТОЧЕЧНАЯ ЛОКАЛЬНАЯ РЕАКЦИЯ НА ПВО
                  if (afterCount > beforeCount) {
                      const parentNodeIdx = this.spawnNodes.findIndex(node => node.x === invader.spawnPointX);
                      if (parentNodeIdx !== -1) {
                         this.spawnNodes[parentNodeIdx].triggerRecalculate(hazards, playerBuildings);
                      }
                  }
               });
           }

           if (arrived || invader.hp <= 0) {
                const parentNodeIdx = this.spawnNodes.findIndex(node => node.x === invader.spawnPointX);
                const parentNode = this.spawnNodes[parentNodeIdx !== -1 ? parentNodeIdx : 0];

                invader.attackers = new Array();
                invader.y = Math.floor(Math.random() * -200) - 40;
                invader.x = parentNode.x;
                invader.hp = 100;
                invader.visibilityTimer = 0;
                invader.moveAngle = Math.PI / 2;

                    // Дроны берут текущую актуальную версию кэша своей точки взлёта
               invader.waypoints = parentNode.getPathCopy();
           } else {
               invader.moveDown();
           }
        }


        return downedInvadersCount;
    }

}
