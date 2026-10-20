import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { NotificationsService } from './notifications.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: 'notifications',
})
export class NotificationsGateway {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, string>(); // userId -> socketId

  async handleConnection(client: any) {
    // Basic auth implementation for WebSocket
    const token = client.handshake.auth.token;
    if (!token) {
      client.disconnect();
      return;
    }
    // In a real app, we'd verify the JWT here
    // For now, we assume the token is valid and use it to identify the user
    const userId = token; // Simplified: token is just userId for prototype
    this.userSockets.set(userId, client.id);
  }

  handleDisconnect(client: any) {
    for (const [userId, socketId] of this.userSockets.entries()) {
      if (socketId === client.id) {
        this.userSockets.delete(userId);
        break;
      }
    }
  }

  sendNotification(userId: string, payload: any) {
    const socketId = this.userSockets.get(userId);
    if (socketId) {
      this.server.to(socketId).emit('notification', payload);
    }
  }
}
