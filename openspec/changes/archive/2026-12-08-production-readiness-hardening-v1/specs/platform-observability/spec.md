# Spec Delta

## ADDED Requirements

### Requirement: Durable asynchronous trace context
绯荤粺 SHALL 鍦� API銆丱utbox銆乄orker 鍜� Provider 闂翠繚鐣� W3C Trace Context 鍜� correlation ID锛涙垚鏈�銆乼oken銆侀噸璇曘�侀槦鍒楃瓑寰呭強杩愯�岀粨灞� SHALL 浠ユ棤 Secret 鐨勬寚鏍囪�板綍銆�

#### Scenario: 娑堟伅琚�鍙︿竴 Worker 娑堣垂
- **WHEN** Worker 娑堣垂鎸佷箙鍖� Outbox 浠诲姟
- **THEN** 杩愯�� Span SHALL 缁ф壙璇锋眰 Trace Context 骞朵繚鐣� correlation ID
