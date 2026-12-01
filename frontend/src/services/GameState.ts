/**
 * Глобальное состояние игры — единый источник правды.
 * Управляет игровым циклом, паузой, отладкой и взаимодействием между Player и Swarm.
 * @module GameState
 */
import { Player } from './Player';
import { Swarm } from '../enemy/Swarm';
import { InterfaceService } from './InterfaceService';
import { InputManager } from './InputManager';
import { ExplosionManager } from './ExplosionManager';

/**
 * Глобальное состояние игры.
 */
export class GameState {
    /** База игрока: здания, РЛС, турели. */
    public player: Player;
    /** Противник: рой БПЛА. */
    public swarm: Swarm;
    /** Сервис UI: выбор объектов, строительство. */
    public interfaceService: InterfaceService;

    /** Текущий счёт (уничтоженные БПЛА). */
    public score: number = 0;
    /** Пауза (игра начинается в паузе — игрок размещает здания). */
    public isPaused: boolean = true;
    /** Конец игры. */
    public isGameOver: boolean = false;

    /** Режим отладки: визуализация путей БПЛА. */
    public isDebugMode: boolean = false;
    /** Покадровая отладка: визуализация A*. */
    public isWaveDebugMode: boolean = false;
    /** Менеджер столкновений и взрывных волн. */
    public explosionManager: ExplosionManager;

    constructor() {
        this.player = new Player();
        // Рой сам внутри себя создаст правильный, единый RouteManager!
        this.swarm = new Swarm();
        this.interfaceService = new InterfaceService();
        this.initSession();
        this.explosionManager = new ExplosionManager();
    }

    /**
     * Инициализация новой сессии: сброс счёта, состояния, юнитов.
     */
    public initSession(): void {
        this.score = 0;
        this.isPaused = true;
        this.isGameOver = false;
        this.isDebugMode = false;
        this.isWaveDebugMode = false;
        
        this.interfaceService.deselectCurrentEntity();
        
        this.player.initStartingUnits();
        this.swarm.initSwarm();
    }

    /** Переключение режима отладки (клавиша K). */
    public toggleDebugMode(): void {
        this.isDebugMode = !this.isDebugMode;
        console.log(`[ОТЛАДКА]: Режим визуализации сетки ИИ переключен: ${this.isDebugMode ? 'ВКЛ 🟢' : 'ВЫКЛ 🔴'}`);
    }

    /** Переключение покадровой отладки A* (клавиша L). */
    public toggleWaveDebugMode(): void {
        this.isWaveDebugMode = !this.isWaveDebugMode;
    }

    /**
     * Основной игровой цикл: обновление UI, игрока и роя.
     * @param deltaTime - время с последнего кадра.
     * @param input - менеджер ввода.
     * @param worldMouse - координаты мыши в мире.
     */
    public update(deltaTime: number, input: InputManager, worldMouse: { x: number, y: number }): void {
        this.interfaceService.update(input, worldMouse);

        if (this.isPaused || this.isGameOver) return;

        // Обновляем анимацию расходящихся колец взрыва
        this.explosionManager.updateExplosions(deltaTime);
        /*
                const powerNodes = this.player.buildings.filter(b => b.type === 'POWER');
                if (powerNodes.every(b => b.isDestroyed) || this.player.buildings.every(b => b.isDestroyed)) {
                    this.isGameOver = true;
                    return;
                }
        */
        // Очищаем список целей перед кадром
        this.player.clearActiveTargets();

        // Игрок сканирует весь воздушный флот роя (камикадзе + разведчики)  // <-- ИЗМЕНЕНО
        this.player.update(deltaTime, this.swarm.getCombatTargets());

        // Рой двигается — цели берёт только из разведсети                  // <-- ИЗМЕНЕНО
        const downedCount = this.swarm.update(deltaTime);

        // Разведчики патрулируют и докладывают о найденных зданиях         // <-- ДОБАВЛЕНО
        this.swarm.runRecon(deltaTime, this.player.buildings);

        // Прибывшие камикадзе обрабатывает менеджер взрывов
        const destroyedBuildings = this.explosionManager.processExplosions(
        this.swarm.takePendingExplosions(),
        this.player.buildings
        );

        // Удаление разрушенных зданий — обязанность оркестратора, не врага
        for (const b of destroyedBuildings) {
            const idx = this.player.buildings.indexOf(b);
            if (idx !== -1) {
                console.log(`[GameState]: Здание ${b.name} уничтожено. Удаляем из памяти базы.`);
                this.player.buildings.splice(idx, 1);
            }
        }

        // Синхронизация разведсети роя: уничтоженные здания вылетают из сети  // <-- ДОБАВЛЕНО
        this.swarm.intelligence.forgetBuildings(destroyedBuildings);

        this.score += downedCount;
    }

}
