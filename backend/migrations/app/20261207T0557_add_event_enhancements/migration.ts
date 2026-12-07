#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0ba0ab0fa00ae2b7e757a73a64f34c6fe650eaf46723031f3bc6552dda697690/contract';
import endContract from '../../snapshots/0ba0ab0fa00ae2b7e757a73a64f34c6fe650eaf46723031f3bc6552dda697690/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/273fae56a6bba226a449832aeacf8e7649dc72000603ee5a5a0d046349d5b6bb/contract';
import startContract from '../../snapshots/273fae56a6bba226a449832aeacf8e7649dc72000603ee5a5a0d046349d5b6bb/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({
        schema: 'public',
        table: 'users',
        column: 'updatedAt',
        to: 'updated_at',
      }),
      this.createTable({
        schema: 'public',
        table: 'categories',
        columns: [
          col('color', 'text', {
            notNull: true,
            default: lit('#6366f1'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'custom_field_responses',
        columns: [
          col('custom_field_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('registration_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('value', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'custom_fields',
        columns: [
          col('event_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('field_type', 'text', {
            notNull: true,
            default: lit('TEXT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('label', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('options', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('order', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('required', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'custom_fields_field_type_check_e64f2a8c',
            sql`"field_type" IN ('TEXT', 'NUMBER', 'SELECT', 'CHECKBOX')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'event_categories',
        columns: [
          col('category_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('event_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['event_id', 'category_id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('cover_image', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('public_slug', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('recurring_end_date', 'timestamptz(3)', {
          codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('recurring_frequency', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('recurring_interval', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('registration_open', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'events',
        column: col('status', 'text', {
          notNull: true,
          default: lit('DRAFT'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_name_key',
        columns: ['name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'categories',
        constraint: 'categories_slug_key',
        columns: ['slug'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'custom_field_responses',
        constraint: 'custom_field_responses_registration_id_custom_field_id_key',
        columns: ['registration_id', 'custom_field_id'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'events',
        constraint: 'events_status_check_a78ed678',
        expression: sql`"status" IN ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'events',
        constraint: 'events_public_slug_key',
        columns: ['public_slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'custom_field_responses',
        index: 'custom_field_responses_custom_field_id_idx_1388c464',
        columns: ['custom_field_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'custom_field_responses',
        index: 'custom_field_responses_registration_id_idx_d5fc3ccf',
        columns: ['registration_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'custom_fields',
        index: 'custom_fields_event_id_idx_a0568112',
        columns: ['event_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_categories',
        index: 'event_categories_category_id_idx_da7213d4',
        columns: ['category_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'event_categories',
        index: 'event_categories_event_id_idx_a0568112',
        columns: ['event_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'custom_field_responses',
        foreignKey: {
          name: 'custom_field_responses_custom_field_id_fkey',
          columns: ['custom_field_id'],
          references: { schema: 'public', table: 'custom_fields', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'custom_field_responses',
        foreignKey: {
          name: 'custom_field_responses_registration_id_fkey',
          columns: ['registration_id'],
          references: { schema: 'public', table: 'registrations', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'custom_fields',
        foreignKey: {
          name: 'custom_fields_event_id_fkey',
          columns: ['event_id'],
          references: { schema: 'public', table: 'events', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_categories',
        foreignKey: {
          name: 'event_categories_category_id_fkey',
          columns: ['category_id'],
          references: { schema: 'public', table: 'categories', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'event_categories',
        foreignKey: {
          name: 'event_categories_event_id_fkey',
          columns: ['event_id'],
          references: { schema: 'public', table: 'events', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
