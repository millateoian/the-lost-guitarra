// The walking levels as data: scenery, platforms, brawls and tips. Bosses live in boss.ts and bosses.ts.
export type Prop = [k: string, x: number, s: number, flip?: boolean]; export type Ledge = [k: string, x: number, y: number, w: number];
export type Walk = { name: string; bg: string; ground: string; dust: string; icon: string; foes: string; props: Prop[]; ledges: Ledge[]; brawls: { x: number; n: number; max: number; kinds: string[]; last?: string }[]; loose: [number, number, string][]; heart: [number, number]; tips: [number, string, string][]; gate?: [string, string, string]; rain?: boolean };
export const LEVELS = 16, END = 6900, CHECKS = [170, 1750, 3150, 4650];
/** [how far the prop's walkable top is below its picture top, side inset] */
export const TOP: Record<string, [number, number]> = { dumpster: [8, 26], t_fridge: [4, 10], t_tyres: [16, 18], t_plank: [4, 10], h_crate: [12, 12], h_bags: [22, 60], h_mixer: [20, 60], h_plank: [18, 14], trashcan: [14, 14], crates2: [5, 16], d_block: [9, 14], d_col: [12, 26], d_pot: [8, 6], p_barrel: [12, 12], p_barrel2: [12, 12], p_cube: [16, 14], p_wash: [10, 12], c_bags: [6, 14], c_crate: [22, 14], c_hay: [6, 22], awning: [8, 25], balcony: [10, 10], plank: [12, 10], d_slab: [9, 14], p_beam: [10, 10], f_stump: [12, 24], f_rock: [10, 28], f_logs: [10, 26], f_log: [24, 12], c_plank: [0, 12], m_rock: [14, 22], m_crate: [10, 12], m_plank: [10, 16], j_cart: [10, 14], j_lock: [10, 12], j_barrel: [8, 8], j_beam: [8, 14], b_safe: [18, 14], b_desk: [18, 14], b_slab: [4, 12], g_block: [14, 16], g_box: [16, 12], g_plank: [14, 10] };
export const WALKS: Record<number, Walk> = {
  3: { name: '¡Salva al oso!', bg: 'forest', ground: 'fground', dust: 'rgba(255,255,235,.16)', icon: 'l_head', foes: 'Luchadores',
    props: [['f_stump', 590, .44], ['f_logs', 1060, .47], ['f_rock', 1660, .46], ['f_stump', 2090, .45, true], ['f_logs', 2580, .47], ['f_rock', 3280, .46, true], ['f_stump', 3590, .45], ['f_logs', 4280, .47], ['f_rock', 4470, .5], ['f_stump', 5090, .44], ['f_logs', 5740, .47]],
    ledges: [['f_log', 1250, -275, 330], ['f_log', 2280, -275, 340], ['f_log', 2860, -262, 320], ['f_log', 3820, -280, 370], ['f_log', 4640, -290, 330], ['f_log', 5330, -265, 340]],
    brawls: [{ x: 900, n: 4, max: 3, kinds: ['norm'] }, { x: 2350, n: 6, max: 3, kinds: ['norm', 'fast'] }, { x: 3950, n: 7, max: 4, kinds: ['norm', 'fast'], last: 'big' }, { x: 5500, n: 8, max: 4, kinds: ['norm', 'fast'], last: 'big' }],
    loose: [[1600, 1950, 'norm'], [2950, 3200, 'fast'], [3250, 3500, 'norm'], [4550, 4800, 'norm'], [4850, 5100, 'fast']], heart: [4000, -335],
    tips: [[0, 'r_mad', '¿Oyes eso? ¡Alguien pide ayuda en el bosque!'], [760, 'r_mad', '¡Los Luchadores capturaron a un oso! ¡Quieren hacer un asado!'], [3000, 'r_ok', '¡Huele a humo! ¡Rápido, Álvaro!'], [5450, 'r_mad', '¡Ahí está el oso! ¡Vence a todos antes de que se lo coman!']] },
  5: { name: '¡Salva al presidente!', bg: 'mine', ground: 'mground', dust: 'rgba(255,245,225,.16)', icon: 'l_head', foes: 'Luchadores',
    props: [['m_crate', 600, .5], ['m_rock', 1040, .5], ['m_crate', 1680, .52], ['m_rock', 2060, .48, true], ['m_crate', 2600, .5], ['m_crate', 4320, .44], ['m_rock', 5180, .42], ['m_crate', 5960, .44]],
    ledges: [['m_plank', 1290, -270, 320], ['m_plank', 2290, -272, 340], ['m_plank', 2860, -262, 310], ['m_plank', 4560, -262, 330], ['m_plank', 5420, -262, 330]],
    brawls: [{ x: 900, n: 5, max: 3, kinds: ['norm', 'fast'] }, { x: 2350, n: 7, max: 3, kinds: ['norm', 'fast'], last: 'big' }],
    loose: [[1600, 1950, 'norm'], [3050, 3200, 'fast'], [4700, 4900, 'norm'], [5600, 5800, 'norm']], heart: [4725, -320],
    tips: [[0, 'r_mad', '¡Los Luchadores encerraron al presidente en esta mina!'], [1900, 'r_mad', '¡Oigo su voz! ¡Está más adelante!'], [3250, 'r_happy', '¡Es él! ¡Rompe la jaula a golpes!']] },
  6: { name: 'La gran fuga', bg: 'prison', ground: 'jground', dust: 'rgba(235,235,255,.16)', icon: 'lp_head', foes: 'policías',
    props: [['j_cart', 600, .46], ['j_barrel', 1080, .56], ['j_lock', 1650, .46], ['j_barrel', 2100, .54], ['j_cart', 2560, .46, true], ['j_lock', 3270, .46], ['j_barrel', 3620, .56], ['j_cart', 4300, .46], ['j_barrel', 4500, .54], ['j_lock', 5090, .46, true], ['j_cart', 5760, .46]],
    ledges: [['j_beam', 1250, -275, 330], ['j_beam', 2280, -275, 340], ['j_beam', 2860, -262, 320], ['j_beam', 3830, -280, 370], ['j_beam', 4640, -290, 330], ['j_beam', 5330, -265, 340]],
    brawls: [{ x: 900, n: 4, max: 2, kinds: ['cop'] }, { x: 2350, n: 5, max: 3, kinds: ['cop', 'copfast'] }, { x: 3950, n: 6, max: 3, kinds: ['cop', 'copfast'], last: 'copbig' }, { x: 5500, n: 7, max: 3, kinds: ['cop', 'copfast'], last: 'copbig' }],
    loose: [[1600, 1950, 'cop'], [2950, 3200, 'copfast'], [3250, 3500, 'cop'], [4550, 4800, 'cop'], [4850, 5100, 'copfast']], heart: [4000, -335],
    tips: [[0, 'r_happy', '¡Lo lograste con una cuchara! ¡Ahora corre a la salida!'], [760, 'r_mad', '¡Los Luchadores son policías! ¡Te descubrieron!'], [3000, 'r_ok', '¡Tú no hiciste nada malo! ¡No te rindas!'], [5900, 'r_happy', '¡Veo la salida!']], gate: ['j_barrel', 'j_beam', '#23234a'] },
  7: { name: 'El desierto de la Arena', bg: 'desert', ground: 'dground', dust: 'rgba(255,240,200,.18)', icon: 'lp_head', foes: 'enemigos',
    props: [['d_block', 620, .42], ['d_pot', 1080, .37], ['d_col', 1700, .42], ['d_block', 2080, .44, true], ['d_pot', 2620, .36], ['d_col', 3300, .4], ['d_block', 3620, .42], ['d_pot', 4260, .38, true], ['d_col', 4420, .44], ['d_block', 5120, .42, true], ['d_pot', 5760, .37], ['d_col', 6080, .42]],
    ledges: [['d_slab', 1270, -275, 330], ['d_slab', 2330, -280, 340], ['d_slab', 2880, -250, 300], ['d_slab', 3860, -285, 360], ['d_slab', 4620, -290, 330], ['d_slab', 5350, -270, 350]],
    brawls: [{ x: 900, n: 4, max: 2, kinds: ['cop'] }, { x: 2350, n: 5, max: 3, kinds: ['cop', 'copfast'] }, { x: 3950, n: 7, max: 3, kinds: ['cop', 'norm', 'copfast'] }, { x: 5500, n: 8, max: 4, kinds: ['cop', 'norm', 'copfast'], last: 'copbig' }],
    loose: [[1600, 1950, 'cop'], [2950, 3200, 'norm'], [3250, 3500, 'cop'], [4550, 4800, 'norm'], [4850, 5100, 'cop']], heart: [4020, -340],
    tips: [[0, 'r_happy', '¡Un desierto! Fabrizio se esconde por aquí.'], [760, 'r_mad', '¡La policía todavía te busca!'], [5900, 'r_calm', 'Siento algo raro en esta arena…']], gate: ['d_col', 'd_slab', '#4a2a12'] },
  9: { name: 'El basurero radiactivo', bg: 'plant', ground: 'pground', dust: 'rgba(240,255,225,.2)', icon: 'k_dyn1', foes: 'enemigos',
    props: [['p_wash', 600, .42], ['p_barrel', 1060, .43], ['p_cube', 1640, .46], ['p_barrel2', 2050, .43], ['p_wash', 2570, .43, true], ['p_cube', 3280, .44], ['p_barrel', 3580, .43], ['p_barrel2', 3680, .4], ['p_wash', 4330, .43], ['p_cube', 4480, .47, true], ['p_barrel', 5090, .43], ['p_wash', 5780, .42], ['p_cube', 6120, .45]],
    ledges: [['p_beam', 1210, -280, 330], ['p_beam', 2170, -265, 350], ['p_beam', 2860, -265, 320], ['p_beam', 3830, -280, 370], ['p_beam', 4640, -295, 330], ['p_beam', 5320, -260, 340]],
    brawls: [{ x: 900, n: 4, max: 2, kinds: ['dyn', 'norm', 'norm'] }, { x: 2350, n: 6, max: 3, kinds: ['bat', 'dyn', 'fast', 'norm'] }, { x: 3950, n: 7, max: 3, kinds: ['gun', 'dyn', 'norm', 'norm'] }, { x: 5500, n: 8, max: 3, kinds: ['bat', 'dyn', 'norm'], last: 'big' }],
    loose: [[1600, 1900, 'dyn'], [2950, 3150, 'norm'], [3250, 3500, 'bat'], [4550, 4800, 'dyn'], [4900, 5100, 'norm']], heart: [4000, -335],
    tips: [[0, 'r_happy', '¡Toma este paraguas! Aquí cae lluvia ácida. Uf, qué mal huele…'], [760, 'r_mad', '¡Zanahorias mutantes! ¡Salta sus disparos y pégales!'], [1420, 'r_mad', '¡Zanahorias con dinamita! ¡Pégales rápido o aléjate!'], [5900, 'r_calm', '¿Oyes esos eructos?']], gate: ['p_barrel', 'p_beam', '#1c3a1a'], rain: true },
  11: { name: 'La bomba del banco', bg: 'bank', ground: 'bground', dust: 'rgba(255,250,235,.2)', icon: 'l_head', foes: 'Luchadores',
    props: [['b_desk', 590, .42], ['b_safe', 1080, .32], ['b_desk', 1640, .4], ['b_safe', 2110, .31], ['b_desk', 2540, .42, true], ['b_safe', 3300, .32], ['b_desk', 3580, .42, true], ['b_desk', 4240, .4], ['b_safe', 4500, .33], ['b_safe', 5120, .32, true], ['b_desk', 5740, .42]],
    ledges: [['b_slab', 1250, -275, 330], ['b_slab', 2280, -275, 340], ['b_slab', 2860, -262, 320], ['b_slab', 3830, -280, 370], ['b_slab', 4640, -290, 330], ['b_slab', 5330, -265, 340]],
    brawls: [{ x: 900, n: 5, max: 3, kinds: ['norm', 'fast'] }, { x: 2350, n: 7, max: 3, kinds: ['norm', 'fast'] }, { x: 3950, n: 7, max: 3, kinds: ['norm', 'fast'], last: 'big' }, { x: 5500, n: 8, max: 3, kinds: ['norm', 'fast'], last: 'big' }],
    loose: [[1600, 1950, 'norm'], [2950, 3200, 'fast'], [4550, 4800, 'norm'], [4850, 5100, 'fast']], heart: [4000, -335],
    tips: [[0, 'r_mad', '¡La bomba está al final del banco! ¡Corre, mira el reloj!'], [760, 'r_mad', '¡Los Luchadores no te van a dejar pasar!'], [3000, 'r_ok', '¡Vas bien! ¡No pierdas tiempo!'], [5900, 'r_mad', '¡Ahí está la bomba! ¡Acércate a ella!']] },
};
WALKS[13] = { name: '¡Salva al gorila!', bg: 'jungle', ground: 'juground', dust: 'rgba(255,255,235,.14)', icon: 'l_head', foes: 'Cazadores',
    props: [['g_block', 590, .38], ['g_box', 1080, .4], ['g_block', 1640, .4, true], ['g_box', 2110, .38], ['g_block', 2560, .4], ['g_box', 3300, .4, true], ['g_block', 3580, .38], ['g_block', 4260, .4, true], ['g_box', 5250, .36], ['g_block', 5780, .4]],
    ledges: [['g_plank', 1240, -270, 350], ['g_plank', 2270, -270, 350], ['g_plank', 2850, -262, 340], ['g_plank', 3820, -278, 370], ['g_plank', 5380, -265, 350]],
    brawls: [{ x: 900, n: 5, max: 3, kinds: ['norm', 'fast'], last: 'net' }, { x: 2350, n: 7, max: 3, kinds: ['norm', 'fast', 'net'] }, { x: 3950, n: 8, max: 3, kinds: ['norm', 'fast', 'net'], last: 'big' }, { x: 5500, n: 12, max: 5, kinds: ['norm', 'fast', 'net'], last: 'big' }],
    loose: [[1600, 1950, 'norm'], [2950, 3200, 'net'], [3250, 3500, 'fast']], heart: [4000, -335],
    tips: [[0, 'r_mad', '¡Hay cazadores en la jungla! ¡Buscan a un gorila!'], [760, 'r_mad', '¡Cuidado con las redes! ¡Si te atrapan, pega muchas veces!'], [3000, 'r_ok', '¡Oigo al gorila! ¡Está más adelante!'], [4600, 'r_mad', '¡Ahí está! ¡Rompe la jaula a golpes!']] };
WALKS[15] = { name: 'El monstruo de basura', bg: 'dump', ground: 'duground', dust: 'rgba(255,240,225,.18)', icon: 'l_head', foes: '',
    props: [['t_tyres', 330, .53], ['t_fridge', 1010, .73], ['t_tyres', 1390, .53], ['t_fridge', 2290, .73, true], ['t_tyres', 3010, .53], ['t_fridge', 3480, .73]],
    ledges: [['t_plank', 440, -272, 330], ['t_plank', 1160, -272, 200], ['t_plank', 1490, -272, 300], ['t_plank', 2420, -272, 330], ['t_plank', 3100, -272, 300], ['t_plank', 3600, -272, 260]], brawls: [], loose: [], heart: [3250, -330],
    tips: [[0, 'r_mad', '¡Es enorme! ¡Si te toca, quedas eliminado!'], [230, 'r_ok', '¡Sube a las plataformas! Ahí arriba no te alcanza.'], [420, 'r_happy', 'Hay que armar una máquina: ¡busca las 8 piezas! Puedes llevar dos a la vez.']] };
WALKS[16] = { name: 'Una casa para el ingeniero', bg: 'site', ground: 'siground', dust: 'rgba(255,255,245,.12)', icon: 'l_head', foes: '',
    props: [['h_crate', 330, .5], ['h_bags', 860, .52], ['h_mixer', 1960, .46], ['h_crate', 2270, .5, true]],
    ledges: [['h_plank', 440, -272, 330], ['h_plank', 2360, -272, 340]], brawls: [], loose: [], heart: [2590, -330],
    tips: [[0, 'r_happy', '¡Hay que ayudar al ingeniero a construir su casa!'], [171, 'r_ok', '¡Sigue la flecha! Primero, trae la madera.']] };
export const NAMES: Record<number, string> = { 2: 'EL PEJELAGARTO', 4: 'EL GUARDIÁN CONEJO', 8: 'EL ESPÍRITU DE LA ARENA', 10: 'EL GORDOTE RADIACTIVO', 12: 'EL REY LUCHADOR', 14: 'LOS TRES OJOS', 114: 'ÁLVARO MALO' };
export const ARENA: Record<number, { bg: string; ground: string; ledge: string; at: [number, number, number][]; intro: [number, string, string][]; win: string }> = {
  8: { bg: 'temple', ground: 'dground', ledge: 'd_slab', at: [[150, -150, 260], [920, -150, 260]], intro: [[.5, '82', 'Qué templo tan silencioso… No me gusta nada.']], win: '¡Salvaste a 82!' },
  10: { bg: 'reactor', ground: 'pground', ledge: 'p_beam', at: [[190, -150, 270], [870, -150, 270]], intro: [[.4, 'Álvaro', '¿Quién hizo ese eructo?'], [1.7, '82', '¡Arriba, Álvaro! ¡Cuidado!']], win: '¡Venciste al Gordote!' },
  4: { bg: 'camp', ground: 'cground', ledge: 'c_plank', at: [[170, -152, 270], [890, -152, 270]], intro: [[.4, 'Álvaro', '¿Un ejército de zanahorias? ¿Quién manda aquí?'], [2.2, '82', '¡Él! ¡El Guardián Conejo!']], win: '¡Venciste al Guardián Conejo!' },
  14: { bg: 'lair', ground: 'laground', ledge: 'g_plank', at: [[170, -152, 270], [890, -152, 270]], intro: [[.4, 'Álvaro', '¡No confío en ti! ¡Tienes cara de tramposo!'], [2.6, '82', '¡Bien dicho! ¡Prepárate, que se enojó!']], win: '¡Venciste a los Tres Ojos!' },
  12: { bg: 'ring', ground: 'rground', ledge: 'b_slab', at: [[170, -152, 270], [890, -152, 270]], intro: [[.4, 'Álvaro', '¡Qué trono tan grande! ¿De quién será?'], [2.2, '82', '¡Del Rey Luchador! ¡Y viene muy enojado!']], win: '¡Venciste al Rey Luchador!' },
};
