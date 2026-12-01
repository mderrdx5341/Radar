/** Обнаруженная опасность (ПВО) — координаты и радиус. */
export interface DiscoveredHazard {
    x: number;
    y: number;
    radius: number;

    /** Приблизительная зона (потеря разведчика), а не точные координаты ПВО. */
    isApproximate?: boolean;
}