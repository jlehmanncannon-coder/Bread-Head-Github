import * as I from '../../src/inventory';
import { receiveFreshNotes } from '../../src/economy';
import { rules } from './fixtures';

const r = rules();
const ip = r.invPorts({ now: () => 0 });
export const createInventory = I.createInventory;
export const countItem = I.countItem;
export const addItem = (inv: I.InventoryState, id: string, n: number, opts: I.AddOptions = {}) => I.addItem(inv, id, n, ip, r.src.economy.satchel, opts);
export const fitUpgrade = (inv: I.InventoryState, uid: string, part: string) => I.fitUpgrade(inv, uid, part, ip);
export const receiveFreshNotesShim = (inv: I.InventoryState, c: number) => receiveFreshNotes(inv, c, 'wire_home:pocket_money', {});
