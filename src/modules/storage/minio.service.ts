import { Injectable, InternalServerErrorException, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class MinioService implements OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private client: Minio.Client;
  private bucket: string;

  constructor(private readonly configService: ConfigService) {
    this.client = new Minio.Client({
      endPoint: this.configService.get<string>('minio.endPoint')!,
      port: this.configService.get<number>('minio.port'),
      useSSL: this.configService.get<boolean>('minio.useSSL'),
      accessKey: this.configService.get<string>('minio.accessKey')!,
      secretKey: this.configService.get<string>('minio.secretKey')!,
    });
    this.bucket = this.configService.get<string>('minio.bucket')!;
  }

  async onModuleInit() {
    try {
      const exists = await this.client.bucketExists(this.bucket);
      if (!exists) {
        await this.client.makeBucket(this.bucket, 'us-east-1');
        this.logger.log(`Bucket "${this.bucket}" created`);
      }
    } catch (err) {
      this.logger.warn(`MinIO init warning: ${(err as Error).message}`);
    }
  }

  async uploadFile(objectName: string, buffer: Buffer, mimeType: string): Promise<string> {
    try {
      await this.client.putObject(this.bucket, objectName, buffer, buffer.length, {
        'Content-Type': mimeType,
      });

      const endPoint = this.configService.get<string>('minio.endPoint');
      const port = this.configService.get<number>('minio.port');
      const useSSL = this.configService.get<boolean>('minio.useSSL');
      const protocol = useSSL ? 'https' : 'http';

      return `${protocol}://${endPoint}:${port}/${this.bucket}/${objectName}`;
    } catch {
      throw new InternalServerErrorException('Failed to upload file');
    }
  }

  async deleteFile(objectName: string): Promise<void> {
    try {
      await this.client.removeObject(this.bucket, objectName);
    } catch {
      throw new InternalServerErrorException('Failed to delete file');
    }
  }
}
