import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Kafka Service - Conexão com Aiven Kafka
 * Broker: kafka-2d7ca99-elcorretor.j.aivencloud.com:28478
 */

const KAFKA_BROKER = process.env.KAFKA_BROKERS || 'kafka-2d7ca99-elcorretor.j.aivencloud.com:28478';
const KAFKA_CLIENT_ID = 'elcorretor-backend';

// Configuração SSL para Aiven (opcional se for plaintext, mas recomendado)
const sslConfig = process.env.KAFKA_CA
    ? {
        ca: [process.env.KAFKA_CA],
        key: process.env.KAFKA_KEY,
        cert: process.env.KAFKA_CERT,
    }
    : false; // Se não houver certs, tenta conexão simples (pode falhar no Aiven)

const kafka = new Kafka({
    clientId: KAFKA_CLIENT_ID,
    brokers: [KAFKA_BROKER],
    ssl: sslConfig,
});

let producer: Producer;
let consumer: Consumer;

/**
 * Inicializar Kafka
 */
export async function initKafka() {
    try {
        producer = kafka.producer();
        await producer.connect();
        console.log('✅ Kafka Producer conectado');

        // Inicializar consumidor padrão para o backend
        consumer = kafka.consumer({ groupId: 'elcorretor-group' });
        await consumer.connect();
        console.log('✅ Kafka Consumer conectado');

        // Exemplo: Ouvir tarefas de vídeo
        await consumer.subscribe({ topic: 'video-tasks', fromBeginning: false });

        await consumer.run({
            eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
                const value = message.value?.toString();
                console.log(`[Kafka] Mensagem recebida no tópico ${topic}:`, value);

                if (topic === 'video-tasks' && value) {
                    const task = JSON.parse(value);
                    // Aqui poderíamos chamar o videoExportService real
                    console.log(`[Kafka] Processando tarefa de vídeo para imóvel: ${task.propertyId}`);
                }
            },
        });

    } catch (error) {
        console.error('❌ Falha ao conectar ao Kafka:', error);
    }
}

/**
 * Publicar evento no Kafka
 */
export async function publishEvent(topic: string, data: any) {
    if (!producer) {
        console.warn('⚠️ Kafka Producer não inicializado. Mensagem não enviada:', topic);
        return;
    }

    try {
        await producer.send({
            topic,
            messages: [
                { value: JSON.stringify(data) },
            ],
        });
        console.log(`[Kafka] Evento publicado em ${topic}`);
    } catch (error) {
        console.error(`❌ Erro ao publicar evento em ${topic}:`, error);
    }
}

export { kafka };
