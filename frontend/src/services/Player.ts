/**
 * Управление базой игрока: здания, РЛС, турели, размещение, энергосеть, снабжение, ремонт.
 * @module Player
 */
import { SimpleRadar, SimpleTurret } from '../units';
import { SimpleInvader } from '../enemy/drones';
import { SimpleBuilding, PowerNode, RepairBay, AmmoDepot } from '../buildings';
import { PlacementManager } from './PlacementManager';

/**
 * База игрока — управляет зданиями, РЛС, турелями ПВО, энергосетью и логистикой.
 */
export class Player {
    /** Золото (не используется в песочнице). */
    public gold: number = 400;
    /** Станции РЛС (обнаружение БПЛА). */
    public radars: Array<SimpleRadar> = new Array<SimpleRadar>();
    /** Турели ПВО (обстрел БПЛА). */
    public turrets: Array<SimpleTurret> = new Array<SimpleTurret>();
    /** Здания инфраструктуры (PowerNode, RepairBay, AmmoDepot). */
    public buildings: Array<SimpleBuilding> = new Array<SimpleBuilding>();
    /** Менеджер размещения зданий. */
    public placement: PlacementManager = new PlacementManager();
    /** Обнаруженные БПЛА (под прицелом РЛС/ПВО). */
    public activeTargets: Array<SimpleInvader> = new Array<SimpleInvader>();

    constructor() {
        this.initStartingUnits();
    }

    /**
     * Инициализация стартовых юнитов (в песочнице закомментирован — карта пустая).
     */
    public initStartingUnits(): void {
        this.gold = 400;
        this.radars = new Array<SimpleRadar>();
        this.turrets = new Array<SimpleTurret>();
        this.buildings = new Array<SimpleBuilding>();
/*
        this.buildings.push(new PowerNode(400, 1120, 'Энергоблок ⚡'));
        this.buildings.push(new RepairBay(800, 1120, 'Ремонтный блок 🛠️'));
        this.buildings.push(new AmmoDepot(1200, 1120, 'Склад боеприпасов 📦'));

        this.radars.push(new SimpleRadar(800, 1000, 'РЛС-1'));
        this.turrets.push(new SimpleTurret(800, 1080, 'ПВО-1'));
        */
    }

    /** Очистка списка обнаруженных целей. */
    public clearActiveTargets(): void {
        this.activeTargets.length = 0; 
    }

    /**
     * Регистрация обнаруженного БПЛА.
     * @param invader - обнаруженный БПЛА.
     */
    public registerDetectedTarget(invader: SimpleInvader): void {
        if (invader.hp > 0 && !this.activeTargets.includes(invader)) {
            this.activeTargets.push(invader);
        }
    }

    /**
     * Размещение здания на карте.
     * Проверяет коллизии с существующими объектами, создаёт здание нужного типа.
     * @param worldX - координата X в мире.
     * @param worldY - координата Y в мире.
     */
    public tryPlaceBuilding(worldX: number, worldY: number): void {
        if (!this.placement.currentBuildType) return;

        // 1. Фиксируем точный радиус коллизии для строящегося "призрака" объекта
        const currentType = this.placement.currentBuildType;
        let currentRadius = 10; // Оригинальный радиус пушек ПВО и станций РЛС (корпус 20x20px)
        
        if (currentType === 'POWER' || currentType === 'REPAIR' || currentType === 'AMMO_DEPOT') {
            currentRadius = 20; // Оригинальный радиус крупных зданий (корпус 40x40px)
        }

        // 2. БЕЗОПАСНАЯ ПРОВЕРКА КОЛЛИЗИЙ (ИСКЛЮЧЕНО ДЕЛЕНИЕ НА undefined И NaN)
        
        // А) Проверяем наложение на существующие здания базы (Энергоблоки, Рем-блоки, Склады БК)
        const hitBuilding = this.buildings.some(b => {
            const distSq = (b.x - worldX) ** 2 + (b.y - worldY) ** 2;
            const bRadius = b.radius || 20; // Если свойства нет, жестко страхуем константой 20
            const minClearance = bRadius + currentRadius + 2; // Сумма радиусов + 2 пикселя зазора
            return distSq < (minClearance * minClearance);
        });

        // Б) Проверяем наложение на радарные станции РЛС (их радиус корпуса всегда равен 10px)
        const hitRadar = this.radars.some(r => {
            const distSq = (r.x - worldX) ** 2 + (r.y - worldY) ** 2;
            const minClearance = 10 + currentRadius + 2; // 10px (радиус РЛС) + радиус призрака + 2px
            return distSq < (minClearance * minClearance);
        });

        // В) Проверяем наложение на батареи ПВО (их радиус корпуса всегда равен 10px)
        const hitTurret = this.turrets.some(t => {
            const distSq = (t.x - worldX) ** 2 + (t.y - worldY) ** 2;
            const minClearance = 10 + currentRadius + 2; // 10px (радиус ПВО) + радиус призрака + 2px
            return distSq < (minClearance * minClearance);
        });

        // Если обнаружено физическое пересечение — блокируем установку
        if (hitBuilding || hitRadar || hitTurret) {
            console.log('[Строительство]: Размещение заблокировано! Объекты пересекаются или стоят слишком близко.');
            return;
        }

        // 3. РАЗМЕЩЕНИЕ ОБЪЕКТА (Если площадка свободна)
        const type = this.placement.currentBuildType;
        
        if (type === 'RADAR') {
            this.radars.push(new SimpleRadar(worldX, worldY, `РЛС-${this.radars.length + 1}`));
        } else if (type === 'TURRET') {
            this.turrets.push(new SimpleTurret(worldX, worldY, `ПВО-${this.turrets.length + 1}`));
        } else if (type === 'POWER') {
            this.buildings.push(new PowerNode(worldX, worldY, `Энергоблок-${this.buildings.length + 1}`));
        } else if (type === 'REPAIR') {
            this.buildings.push(new RepairBay(worldX, worldY, `Рем-Блок-${this.buildings.length + 1}`));
        } else if (type === 'AMMO_DEPOT') {
            this.buildings.push(new AmmoDepot(worldX, worldY, `Склад БК-${this.buildings.length + 1}`));
        }

        console.log(`[Строительство]: Успешно развернут объект ${type}`);
        this.placement.cancelBuilding(); // Очищаем курсор после успешной установки
    }

    /**
     * Основной цикл обновления базы: энергосеть, снабжение БК, ремонт зданий.
     * @param deltaTime - время с последнего кадра.
     * @param allInvaders - все БПЛА для сканирования РЛС.
     */
    public update(deltaTime: number, allInvaders: Array<SimpleInvader>): void {
        const liveBuildings = this.buildings.filter(b => !b.isDestroyed);
        const powerNodes = liveBuildings.filter(b => b.type === 'POWER') as Array<PowerNode>;
        const repairBays = liveBuildings.filter(b => b.type === 'REPAIR') as Array<RepairBay>;
        const ammoDepots = liveBuildings.filter(b => b.type === 'AMMO_DEPOT') as Array<AmmoDepot>;

        // СБРОС СЧЕТЧИКОВ НАГРУЗКИ ПЕРЕД НАЧАЛОМ КАДРА
        powerNodes.forEach(p => p.connectedRadarsCount = 0);
        repairBays.forEach(r => r.connectedBuildingsCount = 0);
        ammoDepots.forEach(a => a.connectedTurretsCount = 0);

        // =========================================================================
        // --- 1. УМНАЯ БАЛАНСИРОВКА ЭНЕРГОСЕТИ (Для РЛС) ---
        // =========================================================================
        
        // ПРОХОД А: Распределяем радары по Энергоблокам с наименьшей текущей загрузкой
        this.radars.forEach(radar => {
            // Находим ВСЕ живые энергоблоки, до которых радар дотягивается (радиус 300px)
            const availableProviders = powerNodes.filter(p => {
                const distSq = (p.x - radar.x) ** 2 + (p.y - radar.y) ** 2;
                return distSq <= p.powerRadius * p.powerRadius;
            });

            if (availableProviders.length > 0) {
                // СОРТИРОВКА: Выбираем блок, у которого прямо сейчас МЕНЬШЕ ВСЕГО подключенных потребителей!
                availableProviders.sort((a, b) => a.connectedRadarsCount - b.connectedRadarsCount);
                
                const bestProvider = availableProviders[0]; // Самый свободный энергоблок
                radar.isPowered = true;
                bestProvider.connectedRadarsCount++;
                (radar as any)._currentProvider = bestProvider;
            } else {
                radar.isPowered = false;
                radar.detectionRadius = 0; 
                (radar as any)._currentProvider = null;
            }
        });

        // ПРОХОД Б: Объявляем дефицит энергии (Voltage Drop) синхронно по сетям
        this.radars.forEach(radar => {
            const provider = (radar as any)._currentProvider;
            if (provider) {
                const isOverloaded = provider.connectedRadarsCount > provider.maxSafeLoad;
                radar.detectionRadius = isOverloaded ? 100 : 180;
            }
        });

        const isGlobalRadarActive = this.radars.some(r => r.isPowered && r.detectionRadius > 0);

        this.radars.forEach(radar => {
            // Плавный поворот антенны РЛС по таймеру (вызываем метод из вашего класса)
            if (typeof (radar as any).rotate === 'function') {
                (radar as any).rotate(deltaTime);
            } else if (typeof (radar as any).update === 'function') {
                (radar as any).update(deltaTime);
            }

            // Вызываем ваш оригинальный метод scan, передавая массив БПЛА и контекст игрока (this)
            radar.scan(allInvaders, this);
        });

        // =========================================================================
        // --- 2. УМНАЯ БАЛАНСИРОВКА ЛОГИСТИКИ БК (Для ПВО) ---
        // =========================================================================
        
        // ПРОХОД А: Распределяем пушки по Складам БК с наименьшей текущей загрузкой
        this.turrets.forEach(turret => {
            // Находим ВСЕ живые склады БК, в радиусе снабжения которых стоит пушка (радиус 350px)
            const availableDepots = ammoDepots.filter(a => {
                const distSq = (a.x - turret.x) ** 2 + (a.y - turret.y) ** 2;
                return distSq <= a.supplyRadius * a.supplyRadius;
            });

            if (availableDepots.length > 0) {
                // СОРТИРОВКА: Направляем патронный кабель к самому СВОБОДНОМУ складу в этом кадре!
                availableDepots.sort((a, b) => a.connectedTurretsCount - b.connectedTurretsCount);
                
                const bestDepot = availableDepots[0]; // Самый свободный арсенал снабжения
                turret.isSupplied = true;
                bestDepot.connectedTurretsCount++;
                (turret as any)._currentDepot = bestDepot;
            } else {
                turret.isSupplied = false;
                turret.hasPenalty = false;
                (turret as any)._currentDepot = null;
            }
        });

        // ПРОХОД Б: Объявляем дефицит патронов синхронно по сетям перегруженных складов
        this.turrets.forEach(turret => {
            const depot = (turret as any)._currentDepot;
            if (depot) {
                turret.hasPenalty = depot.connectedTurretsCount > depot.maxSafeLoad;
            }

            // Запускаем тики движения и стрельбы пушек ПВО
            turret.updateMovement(deltaTime);
            turret.attack(allInvaders, deltaTime, isGlobalRadarActive);
        });

// =========================================================================
        // --- 3. УМНЫЙ ИНЖЕНЕРНЫЙ КОНТУР (Изолированный ремонт зданий) ---
        // =========================================================================
        liveBuildings.forEach(targetBuilding => {
            // Ищем все живые Ремонтные блоки в радиусе 200px
            const healers = repairBays.filter(bay => {
                const distSq = (bay.x - targetBuilding.x) ** 2 + (bay.y - targetBuilding.y) ** 2;
                return distSq <= bay.repairRadius * bay.repairRadius;
            });

            healers.forEach(bay => {
                // RULE 1: Полная изоляция. Ремонтные блоки категорически не чинят другие ремонтные блоки!
                if (targetBuilding.type === 'REPAIR' && bay !== targetBuilding) {
                    return; // Соседний рем-блок для инженеров — невидимка
                }

                const isSelfHeal = bay === targetBuilding;

                // Накручиваем счетчик нагрузки бригады ТОЛЬКО если здание ранено И это не самопочинка!
                if (targetBuilding.hp < (targetBuilding as any).maxHp) {
                    if (!isSelfHeal) {
                        bay.connectedBuildingsCount++;
                    }
                } else {
                    return; // Здание полностью целое, инженеры на него не отвлекаются
                }

                // Рассчитываем итоговую нагрузку (дефицит инженеров N=3)
                const isOverloaded = bay.connectedBuildingsCount > bay.maxSafeLoad;

                // Базовые коэффициенты скорости: самопочинка в 2.5 раза быстрее внешних работ
                let healAmount = isSelfHeal ? 0.1 : 0.04;

                // RULE 3: Если бригады перегружены чужими объектами — скорость внешнего ремонта падает в 3 раза!
                // Но скорость самопочинки (isSelfHeal) остаётся максимальной, удерживая узел на плаву!
                if (isOverloaded && !isSelfHeal) {
                    healAmount /= 3;
                }

                // Накатываем покадровое восстановление прочности
                const maxLimit = (targetBuilding as any).maxHp || 100;
                targetBuilding.hp = Math.min(maxLimit, targetBuilding.hp + healAmount * deltaTime * 0.06);
            });
        });
    } // Конец метода update

}
