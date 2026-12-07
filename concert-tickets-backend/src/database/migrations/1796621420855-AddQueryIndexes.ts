import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddQueryIndexes1796621420855 implements MigrationInterface {
  name = 'AddQueryIndexes1796621420855';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservations_concert_id"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_concerts_active_created_at" ON "concerts"  ("created_at") WHERE "deleted_at" IS NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservation_logs_cancel" ON "reservation_logs"  ("action") WHERE "action" = 'CANCEL'`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservation_logs_created_at" ON "reservation_logs"  ("created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservation_logs_user_created_at" ON "reservation_logs"  ("user_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservations_concert_active" ON "reservations"  ("concert_id") WHERE "status" = 'ACTIVE'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservations_concert_active"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservation_logs_user_created_at"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservation_logs_created_at"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservation_logs_cancel"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_concerts_active_created_at"`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservations_concert_id" ON "reservations" USING btree ("concert_id") `,
    );
  }
}
