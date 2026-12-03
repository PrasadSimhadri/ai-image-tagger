import boto3
import json
import base64
import os

rekognition = boto3.client("rekognition")
s3 = boto3.client("s3")

BUCKET_NAME = "ai-img-tagger"

def lambda_handler(event, context):

    try:
        # Get image sent from the frontend
        body = json.loads(event["body"])

        image_base64 = body["image"]

        # Remove data URL prefix if present
        if "," in image_base64:
            image_base64 = image_base64.split(",")[1]

        # Convert Base64 → image bytes
        image_bytes = base64.b64decode(image_base64)
        filename = body.get("filename", "uploaded-image.jpg")

        s3.put_object(
            Bucket=BUCKET_NAME,
            Key=f"uploads/{filename}",
            Body=image_bytes,
            ContentType=body.get("contentType", "image/jpeg")
        )

        # Analyze image using Rekognition
        response = rekognition.detect_labels(
            Image={
                "Bytes": image_bytes
            },
            MaxLabels=10,
            MinConfidence=70
        )

        labels = [
            {
                "name": label["Name"],
                "confidence": round(label["Confidence"], 2)
            }
            for label in response["Labels"]
        ]

        # Prepare analysis result
        result = {
            "image": filename,
            "labels": labels
        }

        # Generate JSON filename
        json_filename = os.path.splitext(filename)[0] + ".json"

        # Save results in S3
        s3.put_object(
            Bucket=BUCKET_NAME,
            Key=f"results/{json_filename}",
            Body=json.dumps(result, indent=4),
            ContentType="application/json"
        )

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({
                "labels": labels
            })
        }

    except Exception as e:

        return {
            "statusCode": 500,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*"
            },
            "body": json.dumps({
                "error": str(e)
            })
        }