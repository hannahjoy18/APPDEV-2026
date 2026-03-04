package com.hannah.ws.example;

import java.util.Scanner;

import org.springframework.boot.CommandLineRunner;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import com.hannah.ws.dto.Message;

@Component
public class SimulateWs implements CommandLineRunner {
    private final SimpMessagingTemplate messagingTemplate;

    public SimulateWs(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public void run(String... args) {
        Scanner sc = new Scanner(System.in);
        System.out.println("WebSocket Simulator**********");
        System.out.println("Type a message and press Enter to send...");

        while (sc.hasNextLine()) {
            String input = sc.nextLine().trim();
            if (input.isBlank()) continue;

            // content, sender, type, fileUrl, replyToId, duration, timestamp
            Message msg = new Message(input, "SERVER", "CHAT", null, null, null, System.currentTimeMillis());
            messagingTemplate.convertAndSend("/topic/channel1", msg);
            System.out.println("**********server sent a message: " + input);
        }
    }
}