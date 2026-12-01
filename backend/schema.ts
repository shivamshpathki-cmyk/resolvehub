import {sqliteTable,text,integer,index} from 'drizzle-orm/sqlite-core';
export const sessions=sqliteTable('sessions',{id:text().primaryKey(),expires:integer().notNull(),role:text().notNull()});
export const tickets=sqliteTable('tickets',{id:text().primaryKey(),sid:text().notNull().references(()=>sessions.id,{onDelete:'cascade'}),version:integer().notNull(),data:text().notNull()},t=>[index('ticket_workspace').on(t.sid)]);
export const releases=sqliteTable('releases',{id:text().primaryKey(),data:text().notNull()});
