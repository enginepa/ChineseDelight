/**
 * 食物双轨增益与附加食用效果数据表（纯数据模块，不依赖运行时 API）。
 * 键为完整物品 ID，值定义舒适（Comfort）、滋养（Nourishment）及即时触发效果。
 */
export const FOOD_EFFECTS = {
    "chinesedelight:white_porridge": {
        comfortSec: 60
    },
    "chinesedelight:century_egg_pork_porridge": {
        comfortSec: 180
    },
    "chinesedelight:tingzai_porridge": {
        comfortSec: 240
    },
    "chinesedelight:chaoshan_seafood_porridge": {
        comfortSec: 300,
        nourishSec: 120
    },
    "chinesedelight:laba_porridge": {
        comfortSec: 300,
        extraSaturation: 4
    },
    "chinesedelight:osmanthus_red_bean_porridge": {
        comfortSec: 180,
        instantHeal: 2
    },
    "chinesedelight:meiling_porridge": {
        comfortSec: 240,
        clearEffects: ["poison", "weakness"]
    }
};
