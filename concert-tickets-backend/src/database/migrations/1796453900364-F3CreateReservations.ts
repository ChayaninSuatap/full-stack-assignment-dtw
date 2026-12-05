import { MigrationInterface, QueryRunner } from 'typeorm';

export class F3CreateReservations1796453900364 implements MigrationInterface {
  name = 'F3CreateReservations1796453900364';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."reservation_action" AS ENUM('RESERVE', 'CANCEL')`,
    );
    await queryRunner.query(
      `CREATE TABLE "reservation_logs" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "concert_id" uuid NOT NULL, "action" "public"."reservation_action" NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_74871dcf9ed2c7df8d0519d6645" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."reservation_status" AS ENUM('ACTIVE', 'CANCELLED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "reservations" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "user_id" uuid NOT NULL, "concert_id" uuid NOT NULL, "status" "public"."reservation_status" NOT NULL DEFAULT 'ACTIVE', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "cancelled_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_da95cef71b617ac35dc5bcda243" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_reservations_concert_id" ON "reservations"  ("concert_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_reservations_user_concert_active" ON "reservations"  ("user_id", "concert_id") WHERE "status" = 'ACTIVE'`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservation_logs" ADD CONSTRAINT "FK_4b183a22277e550da831f21bf74" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservation_logs" ADD CONSTRAINT "FK_180ac7f5811bcd8640e14952f0b" FOREIGN KEY ("concert_id") REFERENCES "concerts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservations" ADD CONSTRAINT "FK_4af5055a871c46d011345a255a6" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservations" ADD CONSTRAINT "FK_ff30cfc107bad916b328fa31c50" FOREIGN KEY ("concert_id") REFERENCES "concerts"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "reservations" DROP CONSTRAINT "FK_ff30cfc107bad916b328fa31c50"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservations" DROP CONSTRAINT "FK_4af5055a871c46d011345a255a6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservation_logs" DROP CONSTRAINT "FK_180ac7f5811bcd8640e14952f0b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "reservation_logs" DROP CONSTRAINT "FK_4b183a22277e550da831f21bf74"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."UQ_reservations_user_concert_active"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_reservations_concert_id"`,
    );
    await queryRunner.query(`DROP TABLE "reservations"`);
    await queryRunner.query(`DROP TYPE "public"."reservation_status"`);
    await queryRunner.query(`DROP TABLE "reservation_logs"`);
    await queryRunner.query(`DROP TYPE "public"."reservation_action"`);
  }
}
