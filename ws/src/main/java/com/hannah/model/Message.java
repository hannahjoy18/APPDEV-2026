package com.hannah.ws.dto;

public class Message {
    private String content;
    private String sender;
    private String type;    
    private String fileUrl; 
    private String replyToId;
    private String tempId;
    private Integer duration;
    private Long timestamp;
    
    public String getContent() {
        return content;
    }
    public void setContent(String content) {
        this.content = content;
    }
    public String getSender() {
        return sender;
    }
    public void setSender(String sender) {
        this.sender = sender;
    }
    public String getType() {
        return type;
    }
    public void setType(String type) {
        this.type = type;
    }
    public String getFileUrl() {
        return fileUrl;
    }
    public void setFileUrl(String fileUrl) {
        this.fileUrl = fileUrl;
    }
    public String getReplyToId(){
        return replyToId;
    }
    public void setReplyToId(String replyToId) {
        this.replyToId = replyToId;
    }
    public Integer getDuration() {
        return duration;
    }
    public void setDuration(Integer duration) {
        this.duration = duration;
    }
    public String getTempId() {
        return tempId;
    }
    public void setTempId(String tempId) {
        this.tempId = tempId;
    }
    public Long timestamp() {
        return timestamp;
    }
    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }
    public Message(String content, String sender, String type, String fileUrl, String replyToId, String tempId, Integer duration, Long timestamp) {
        this.content = content;
        this.sender = sender;
        this.type = type;
        this.fileUrl = fileUrl;
        this.replyToId = replyToId;
        this.tempId = tempId;
        this.duration = duration;
        this.timestamp = timestamp;
    }
}
