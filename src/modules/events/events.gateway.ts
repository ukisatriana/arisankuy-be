import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/ws',
})
export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(EventsGateway.name);

  afterInit() {
    this.logger.log('WebSocket gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.debug(`Client connected: ${client.id}`);
    const groupId = client.handshake.query.groupId as string | undefined;
    if (groupId) {
      void client.join(`group:${groupId}`);
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.debug(`Client disconnected: ${client.id}`);
  }

  // ─── Broadcast events ────────────────────────────────────────────────────

  @OnEvent('payment.updated')
  handlePaymentUpdated(payload: { payment: { groupId: string } }) {
    this.server
      .to(`group:${payload.payment.groupId}`)
      .emit('payment.updated', payload.payment);
  }

  @OnEvent('lottery.finished')
  handleLotteryFinished(payload: { lottery: { groupId: string } }) {
    this.server
      .to(`group:${payload.lottery.groupId}`)
      .emit('lottery.finished', payload.lottery);
  }

  @OnEvent('notification.created')
  handleNotificationCreated(payload: { notification: { userId: string } }) {
    this.server
      .to(`user:${payload.notification.userId}`)
      .emit('notification.created', payload.notification);
  }
}
