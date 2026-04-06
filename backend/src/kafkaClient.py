from typing import Protocol


class KafkaClient(Protocol):

    def send(self) -> str:
        pass


class DummyKafkaClient:

    def send(self, topic: str, data: dict) -> str:
        # In a real implementation, this would send data to a Kafka topic
        print(f"Data sent to Kafka topic '{topic}': {data}")
        return "Data sent to Kafka successfully"


def getKafkaClient() -> KafkaClient:
    # In a real implementation, this would return an instance of a class that implements the KafkaClient protocol
    return DummyKafkaClient()


kafkaProducer = getKafkaClient()
