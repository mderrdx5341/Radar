/**
 * Управление роем БПЛА: спавн, перестройка маршрутов, респавн.
 * Противник — управляет волнами БПЛА-камикадзе.
 * БПЛА не видят РЛС/ПВО пока по ним не начнут стрелять.
 * При уничтожении передаёт координаты ПВО для перестройки маршрутов.
 */
import { SimpleInvader, RouteManager, SpawnNode } from '../entities';
import { CollisionManager } from './CollisionManager';
import { SimpleBuilding } from '../entities/buildings/SimpleBuilding';

/**
 * Противник — управляет роем БПЛА-камикадзе.
 * @module EnemySwarm
 */
export class EnemySwarm {
    /** Активные БПЛА-камикадзе. */
    public invaders: Array<SimpleInvader> = new Array<SimpleInvader>();
    /** Менеджер маршрутизации: точки спавна и обнаруженные опасности. */
    public routeManager: RouteManager;
    /** Точки спавна (бункеры). */
    public spawnNodes: Array<SpawnNode> = new Array<SpawnNode>();

    constructor() {
        this.routeManager = new RouteManager();
        this.initSwarm();
    }

    /**
     * Инициализация роя: создаёт точки спавна и стартовых БПЛА.
     */
    public initSwarm(): void {
        this.invaders = new Array<SimpleInvader>();
        this.spawnNodes = new Array<SpawnNode>();
        
        this.routeManager.spawnPoints.forEach((spawnX, index) => {
            const node = new SpawnNode(spawnX, -50, index);
            this.spawnNodes.push(node);
        });

        this.spawnNodes.forEach((node) => {
            const invader = new SimpleInvader(node.x, Math.floor(Math.random() * -300) - 50);
            invader.spawnPointX = node.x; 
            this.invaders.push(invader);
        });
    }

    /**
     * Инициализация стартовых маршрутов для первой волны БПЛА через мгновенный A*.
     * @param playerBuildings - здания Player для построения маршрутов.
     */
    public buildInitialFlightPlans(playerBuildings: Array<SimpleBuilding>): void {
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
        public update(deltaTime: number, collisionManager: CollisionManager, playerBuildings: Array<SimpleBuilding>): number {
        let downedInvadersCount = 0;
        const hazards = this.routeManager.getDiscoveredHazards();

        // СИТУАЦИЯ 2: РЕАКЦИЯ НА УНИЧТОЖЕНИЕ ЗДАНИЙ (Тактическое перенацеливание волны)
        // ИСПРАВЛЕНО: Теперь точка взлёта проверяет, ОСТАЛОСЬ ЛИ здание в живых в общем массиве playerBuildings!
        // Если здания физически больше нет в списке — принудительно перенаправляем рой на живой объект!
        this.spawnNodes.forEach(node => {
            if (node.currentTargetBuilding) {
                const isStillAlive = playerBuildings.includes(node.currentTargetBuilding);
                if (!isStillAlive) {
                    node.triggerRecalculate(hazards, playerBuildings);
                }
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
            
            let shouldRespawn = collisionManager.checkSuicideStrikes(invader, playerBuildings);

            // =========================================================================
            // ЖЁСТКИЙ АРХИТЕКТУРНЫЙ ФИКС: УДАЛЕНИЕ РАЗРУШЕННОГО ЗДАНИЯ ИЗ МАССИВА
            // =========================================================================
            if (shouldRespawn) {
                // Ищем в массиве здание, чьё здоровье упало до 0 после этого удара
                for (let j = playerBuildings.length - 1; j >= 0; j--) {
                    const b = playerBuildings[j];
                    if (b.hp <= 0) {
                        console.log(`[EnemySwarm]: СТИРАНИЕ ОБЪЕКТА. Здание ${b.name} уничтожено. Удаляем из памяти базы.`);
                        
                        // Удаляем разрушенное здание из оригинального массива на месте (через splice)
                        playerBuildings.splice(j, 1);
                    }
                }
            }

            if (!shouldRespawn && (invader.y > 1200 || invader.hp <= 0)) {
                if (invader.hp <= 0) {
                    downedInvadersCount++;
                    
                    // БПЛА сливает координаты пушки в сеть радиоразведки роя
                    invader.attackers.forEach(turret => {
                        const beforeCount = this.routeManager.getDiscoveredHazards().length;
                        this.routeManager.reportHazard(turret);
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
                shouldRespawn = true;
            }

            if (shouldRespawn) {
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
