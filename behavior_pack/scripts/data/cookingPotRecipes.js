/**
 * 中式乐事厨锅配方表（纯数据模块，不依赖运行时 API）。
 * 注意：农夫乐事主包字段名固定为 identifer（缺少第二个 i）。
 * feat/addon-compat 分支：所有大葱/白菜/海鲜/竹叶/玉米/土豆片槽位均使用 FD 原生数组 OR 软兼容，
 * 并追加 6 条真食用油/米酒/陈醋/菠萝/青椒高产联动配方（未安装对应附属时自动忽略，零报错）。
 */
export const cookingPotRecipes = [
    {
        "identifer": "chinesedelight:soy_milk",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:glass_bottle"
        },
        "result": {
            "item": "chinesedelight:soy_milk",
            "count": 1,
            "amount": 1
        },
        "time": 160,
        "experience": 0.5
    },
    {
        "identifer": "chinesedelight:tofu",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "chinesedelight:soy_milk"
            },
            {
                "item": "chinesedelight:soy_milk"
            }
        ],
        "result": {
            "item": "chinesedelight:tofu",
            "count": 1,
            "amount": 2
        },
        "time": 160,
        "experience": 0.5
    },
    {
        "identifer": "chinesedelight:soy_sauce",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "minecraft:wheat"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:glass_bottle"
        },
        "result": {
            "item": "chinesedelight:soy_sauce",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 0.8
    },
    {
        "identifer": "chinesedelight:chili_oil_sauce",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:peanut"
            }
        ],
        "container": {
            "item": "minecraft:glass_bottle"
        },
        "result": {
            "item": "chinesedelight:chili_oil_sauce",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:red_sour_soup_base",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_tomato"
            },
            {
                "tag": "farmersdelight:is_tomato"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:red_sour_soup_base",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:white_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "tag": "farmersdelight:is_rice"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:white_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 160,
        "experience": 0.5
    },
    {
        "identifer": "chinesedelight:century_egg_pork_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "tag": "minecraft:egg"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:century_egg_pork_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:tingzai_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            {
                "item": "chinesedelight:peanut"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "tag": "minecraft:egg"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:tingzai_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:chaoshan_seafood_porridge_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "minecraft:cod"
                }
            ],
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "minecraft:salmon"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "chinesedelight:clay_pot"
        },
        "result": {
            "item": "chinesedelight:chaoshan_seafood_porridge_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:laba_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "item": "chinesedelight:red_bean"
            },
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "chinesedelight:peanut"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:laba_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:osmanthus_red_bean_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "item": "chinesedelight:red_bean"
            },
            {
                "item": "chinesedelight:red_bean"
            },
            {
                "item": "minecraft:sugar"
            },
            {
                "item": "minecraft:dandelion"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:osmanthus_red_bean_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:meiling_porridge",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "item": "chinesedelight:soy_milk"
            },
            {
                "item": "minecraft:potato"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:meiling_porridge",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:peking_duck_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:peking_duck_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:buddha_jumps_over_the_wall_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "oceansdelight:elder_guardian_slice"
                },
                {
                    "item": "minecraft:nautilus_shell"
                }
            ],
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            {
                "item": "minecraft:brown_mushroom"
            },
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "chinesedelight:clay_pot"
        },
        "result": {
            "item": "chinesedelight:buddha_jumps_over_the_wall_block",
            "count": 1,
            "amount": 1
        },
        "time": 300,
        "experience": 2.5
    },
    {
        "identifer": "chinesedelight:chopped_chili_fish_head_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "minecraft:cod"
            },
            {
                "item": "minecraft:salmon"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:chopped_chili_fish_head_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:squirrel_mandarin_fish_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "minecraft:cod"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            {
                "tag": "farmersdelight:is_tomato"
            },
            {
                "item": "minecraft:sugar"
            },
            {
                "item": "chinesedelight:peanut"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:squirrel_mandarin_fish_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:xinjiang_big_plate_chicken_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "minecraft:potato"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:xinjiang_big_plate_chicken_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:roast_whole_lamb_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:mutton"
                },
                {
                    "item": "chinesedelight:raw_mutton_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_mutton"
                }
            ],
            [
                {
                    "item": "minecraft:mutton"
                },
                {
                    "item": "chinesedelight:raw_mutton_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_mutton"
                }
            ],
            [
                {
                    "item": "minecraft:mutton"
                },
                {
                    "item": "chinesedelight:raw_mutton_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_mutton"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:roast_whole_lamb_block",
            "count": 1,
            "amount": 1
        },
        "time": 280,
        "experience": 2.2
    },
    {
        "identifer": "chinesedelight:white_cut_chicken_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:white_cut_chicken_block",
            "count": 1,
            "amount": 1
        },
        "time": 240,
        "experience": 1.8
    },
    {
        "identifer": "chinesedelight:sauerkraut_fish_basin_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                },
                {
                    "item": "brewinandchewin:kimchi"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:sauerkraut_fish_basin_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:steam_pot_chicken_block",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "minecraft:brown_mushroom"
            },
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "chinesedelight:clay_pot"
        },
        "result": {
            "item": "chinesedelight:steam_pot_chicken_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 2
    },
    {
        "identifer": "chinesedelight:mapo_tofu",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "chinesedelight:tofu"
            },
            {
                "item": "chinesedelight:tofu"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:chili_oil_sauce"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:mapo_tofu",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:kung_pao_chicken",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "chinesedelight:peanut"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:kung_pao_chicken",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:twice_cooked_pork",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:chili_oil_sauce"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                },
                {
                    "tag": "farmersdelight:bell_pepper"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:twice_cooked_pork",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:dongpo_pork",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:sugar"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:dongpo_pork",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.4
    },
    {
        "identifer": "chinesedelight:guo_bao_rou",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "minecraft:wheat"
            },
            {
                "item": "minecraft:sugar"
            },
            {
                "item": "minecraft:carrot"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:guo_bao_rou",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:sweet_sour_pork_ribs",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:sugar"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:sweet_sour_pork_ribs",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:laziji",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:peanut"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:laziji",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:steamed_pork_rice_flour",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "tag": "farmersdelight:is_rice"
            },
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:potato"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:steamed_pork_rice_flour",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.3
    },
    {
        "identifer": "chinesedelight:stinky_mandarin_fish",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "minecraft:cod"
            },
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "minecraft:fermented_spider_eye"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:stinky_mandarin_fish",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.5
    },
    {
        "identifer": "chinesedelight:three_cup_chicken",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:sugar"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:three_cup_chicken",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:typhoon_shelter_crab",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:cooked_crab"
                },
                {
                    "item": "crabbersdelight:crab_legs"
                },
                {
                    "item": "minecraft:nautilus_shell"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:peanut"
            },
            {
                "item": "minecraft:wheat"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:typhoon_shelter_crab",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.5
    },
    {
        "identifer": "chinesedelight:braised_crayfish",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "item": "minecraft:salmon"
                }
            ],
            {
                "item": "chinesedelight:chili_oil_sauce"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:braised_crayfish",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.3
    },
    {
        "identifer": "chinesedelight:char_siu",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "minecraft:honey_bottle"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:char_siu",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.3
    },
    {
        "identifer": "chinesedelight:hand_grabbed_mutton",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:mutton"
                },
                {
                    "item": "chinesedelight:raw_mutton_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_mutton"
                }
            ],
            [
                {
                    "item": "minecraft:mutton"
                },
                {
                    "item": "chinesedelight:raw_mutton_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_mutton"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:hand_grabbed_mutton",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.4
    },
    {
        "identifer": "chinesedelight:oil_splashed_noodles",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_pasta"
            },
            {
                "item": "chinesedelight:chili_oil_sauce"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:oil_splashed_noodles",
            "count": 1,
            "amount": 1
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:taiwan_beef_noodles",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_pasta"
            },
            [
                {
                    "item": "minecraft:beef"
                },
                {
                    "item": "chinesedelight:raw_beef_slice"
                },
                {
                    "tag": "farmersdelight:is_raw_beef"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "tag": "farmersdelight:is_tomato"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:taiwan_beef_noodles",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.4
    },
    {
        "identifer": "chinesedelight:braised_pork_rice",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "tag": "minecraft:egg"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:braised_pork_rice",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:luosifen",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_pasta"
            },
            {
                "item": "chinesedelight:red_sour_soup_base"
            },
            {
                "item": "chinesedelight:peanut"
            },
            {
                "item": "chinesedelight:tofu"
            },
            {
                "item": "minecraft:bamboo"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:luosifen",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.3
    },
    {
        "identifer": "chinesedelight:oyster_omelette",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "crabbersdelight:clam"
                },
                {
                    "tag": "farmersdelight:clam"
                },
                {
                    "item": "minecraft:nautilus_shell"
                }
            ],
            {
                "tag": "minecraft:egg"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "minecraft:potato"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:oyster_omelette",
            "count": 1,
            "amount": 1
        },
        "time": 180,
        "experience": 1.1
    },
    {
        "identifer": "chinesedelight:lotus_root_rib_soup",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "minecraft:kelp"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            [
                {
                    "item": "minecraft:carrot"
                },
                {
                    "tag": "farmersdelight:is_corn"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:lotus_root_rib_soup",
            "count": 1,
            "amount": 1
        },
        "time": 220,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:cantonese_siu_mai",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            {
                "item": "minecraft:carrot"
            }
        ],
        "result": {
            "item": "chinesedelight:cantonese_siu_mai",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:goubuli_baozi_meat",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "result": {
            "item": "chinesedelight:goubuli_baozi_meat",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:goubuli_baozi_veg",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                }
            ],
            {
                "item": "chinesedelight:tofu"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:goubuli_baozi_veg",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 0.9
    },
    {
        "identifer": "chinesedelight:goubuli_baozi_sweet",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            {
                "item": "chinesedelight:red_bean"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "result": {
            "item": "chinesedelight:goubuli_baozi_sweet",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 0.9
    },
    {
        "identifer": "chinesedelight:goubuli_baozi_seafood",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "minecraft:cod"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:goubuli_baozi_seafood",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:dumpling_meat",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:dumpling_meat",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:dumpling_veg",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                }
            ],
            {
                "tag": "minecraft:egg"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:dumpling_veg",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 0.9
    },
    {
        "identifer": "chinesedelight:dumpling_sweet",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            {
                "item": "chinesedelight:peanut"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "result": {
            "item": "chinesedelight:dumpling_sweet",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 0.9
    },
    {
        "identifer": "chinesedelight:dumpling_seafood",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "minecraft:salmon"
                }
            ],
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:dumpling_seafood",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:zongzi_meat",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "tea_aroma:bamboo_leaves"
                },
                {
                    "item": "minecraft:bamboo"
                }
            ],
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "result": {
            "item": "chinesedelight:zongzi_meat",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1.1
    },
    {
        "identifer": "chinesedelight:zongzi_veg",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "tea_aroma:bamboo_leaves"
                },
                {
                    "item": "minecraft:bamboo"
                }
            ],
            {
                "item": "minecraft:brown_mushroom"
            },
            {
                "item": "chinesedelight:soybean"
            }
        ],
        "result": {
            "item": "chinesedelight:zongzi_veg",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:zongzi_sweet",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "tea_aroma:bamboo_leaves"
                },
                {
                    "item": "minecraft:bamboo"
                }
            ],
            {
                "item": "chinesedelight:red_bean"
            },
            {
                "item": "minecraft:sugar"
            }
        ],
        "result": {
            "item": "chinesedelight:zongzi_sweet",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:zongzi_seafood",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "tea_aroma:bamboo_leaves"
                },
                {
                    "item": "minecraft:bamboo"
                }
            ],
            {
                "tag": "farmersdelight:is_raw_fish"
            },
            [
                {
                    "tag": "farmersdelight:raw_seafood"
                },
                {
                    "tag": "farmersdelight:raw_shrimp"
                },
                {
                    "tag": "farmersdelight:raw_calamari"
                },
                {
                    "item": "crabbersdelight:raw_crab"
                },
                {
                    "item": "crabbersdelight:raw_clawster"
                },
                {
                    "item": "crabbersdelight:raw_shrimp"
                },
                {
                    "item": "crabbersdelight:raw_clam_meat"
                },
                {
                    "item": "oceanic_delight:shrimp"
                },
                {
                    "item": "oceansdelight:tentacles"
                },
                {
                    "item": "minecraft:nautilus_shell"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:zongzi_seafood",
            "count": 1,
            "amount": 2
        },
        "time": 200,
        "experience": 1.1
    },
    {
        "identifer": "chinesedelight:general_tso_chicken",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "minecraft:sugar"
            },
            {
                "item": "chinesedelight:soy_sauce"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:general_tso_chicken",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:arroz_chaufa",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "tag": "minecraft:egg"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:arroz_chaufa",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:salt_pepper_chips",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:potato"
                },
                {
                    "tag": "farmersdelight:potato_slices"
                }
            ],
            [
                {
                    "item": "minecraft:potato"
                },
                {
                    "tag": "farmersdelight:potato_slices"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "result": {
            "item": "chinesedelight:salt_pepper_chips",
            "count": 1,
            "amount": 2
        },
        "time": 160,
        "experience": 0.8
    },
    {
        "identifer": "chinesedelight:honey_chicken",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "minecraft:honey_bottle"
            },
            {
                "item": "minecraft:wheat"
            },
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:honey_chicken",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:dim_sim",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_dough"
            },
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                }
            ],
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "result": {
            "item": "chinesedelight:dim_sim",
            "count": 1,
            "amount": 2
        },
        "time": 180,
        "experience": 1
    },
    {
        "identifer": "chinesedelight:jajangmyeon",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_pasta"
            },
            {
                "item": "chinesedelight:soybean"
            },
            {
                "item": "chinesedelight:soy_sauce"
            },
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "tag": "farmersdelight:is_onion"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:jajangmyeon",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:bol_renverse",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "tag": "farmersdelight:is_rice"
            },
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "tag": "minecraft:egg"
            },
            [
                {
                    "tag": "farmersdelight:is_cabbage"
                },
                {
                    "tag": "farmersdelight:is_chinese_cabbage"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:bol_renverse",
            "count": 1,
            "amount": 1
        },
        "time": 200,
        "experience": 1.3
    },
    {
        "identifer": "chinesedelight:chili_oil_sauce_compat_oil",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            {
                "item": "rusticdelight:cooking_oil"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:glass_bottle"
        },
        "result": {
            "item": "chinesedelight:chili_oil_sauce",
            "count": 1,
            "amount": 2
        },
        "time": 160,
        "experience": 0.6
    },
    {
        "identifer": "chinesedelight:dongpo_pork_compat_rice_wine",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "brewinandchewin:rice_wine"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:dongpo_pork",
            "count": 1,
            "amount": 1
        },
        "time": 180,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:three_cup_chicken_compat_rice_wine",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "brewinandchewin:rice_wine"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ],
            {
                "item": "chinesedelight:chili_pepper"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:three_cup_chicken",
            "count": 1,
            "amount": 1
        },
        "time": 160,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:sweet_sour_pork_ribs_compat_vinegar",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "chinesedelight:soy_sauce"
            },
            {
                "item": "dumplings_delight:vinegar"
            },
            {
                "item": "minecraft:sugar"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:sweet_sour_pork_ribs",
            "count": 1,
            "amount": 1
        },
        "time": 160,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:guo_bao_rou_compat_pineapple",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:porkchop"
                },
                {
                    "tag": "farmersdelight:is_raw_porkchop"
                }
            ],
            {
                "item": "minecraft:wheat"
            },
            {
                "item": "minecraft:sugar"
            },
            {
                "tag": "farmersdelight:is_pineapple"
            },
            [
                {
                    "item": "chinesedelight:scallion"
                },
                {
                    "tag": "farmersdelight:is_greenonion"
                }
            ]
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:guo_bao_rou",
            "count": 1,
            "amount": 1
        },
        "time": 160,
        "experience": 1.2
    },
    {
        "identifer": "chinesedelight:xinjiang_big_plate_chicken_compat_pepper",
        "type": "farmersdelight:cooking",
        "tags": [
            "cooking_pot"
        ],
        "ingredients": [
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            [
                {
                    "item": "minecraft:chicken"
                },
                {
                    "tag": "farmersdelight:is_raw_chicken"
                }
            ],
            {
                "item": "minecraft:potato"
            },
            {
                "tag": "farmersdelight:bell_pepper"
            },
            {
                "item": "chinesedelight:chili_pepper"
            },
            {
                "item": "chinesedelight:soy_sauce"
            }
        ],
        "container": {
            "item": "minecraft:bowl"
        },
        "result": {
            "item": "chinesedelight:xinjiang_big_plate_chicken_block",
            "count": 1,
            "amount": 1
        },
        "time": 260,
        "experience": 1.5
    },
    {
        "identifer": "chinesedelight:boil_raw_dumpling_meat",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_dumpling_meat" }],
        "result": { "item": "chinesedelight:dumpling_meat", "count": 1, "amount": 1 },
        "time": 100,
        "experience": 0.4
    },
    {
        "identifer": "chinesedelight:boil_raw_dumpling_veg",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_dumpling_veg" }],
        "result": { "item": "chinesedelight:dumpling_veg", "count": 1, "amount": 1 },
        "time": 100,
        "experience": 0.4
    },
    {
        "identifer": "chinesedelight:boil_raw_dumpling_sweet",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_dumpling_sweet" }],
        "result": { "item": "chinesedelight:dumpling_sweet", "count": 1, "amount": 1 },
        "time": 100,
        "experience": 0.4
    },
    {
        "identifer": "chinesedelight:boil_raw_dumpling_seafood",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_dumpling_seafood" }],
        "result": { "item": "chinesedelight:dumpling_seafood", "count": 1, "amount": 1 },
        "time": 100,
        "experience": 0.4
    },
    {
        "identifer": "chinesedelight:boil_raw_zongzi_meat",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_zongzi_meat" }],
        "result": { "item": "chinesedelight:zongzi_meat", "count": 1, "amount": 1 },
        "time": 140,
        "experience": 0.5
    },
    {
        "identifer": "chinesedelight:boil_raw_zongzi_veg",
        "type": "farmersdelight:cooking",
        "tags": ["cooking_pot"],
        "ingredients": [{ "item": "chinesedelight:raw_zongzi_veg" }],
        "result": { "item": "chinesedelight:zongzi_veg", "count": 1, "amount": 1 },
        "time": 140,
        "experience": 0.5
    }
];
