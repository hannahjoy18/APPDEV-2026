package com.hannah.ws.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller; 

import com.hannah.ws.dto.Message;

@Controller 
public class ChatController {

    @MessageMapping("/chat")
    @SendTo("/topic/channel1")
    public Message handleMessage(Message message) {
        return message;
    }
}