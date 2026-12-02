pipeline {
    agent any

    parameters {
        booleanParam(
            name: 'RUN_UNIT_TESTS',
            defaultValue: true,
            description: 'Run FastAPI pytest suite inside a Python container'
        )
        booleanParam(
            name: 'PUSH_TO_REGISTRY',
            defaultValue: false,
            description: 'Push built images to Docker Hub or AWS ECR'
        )
        booleanParam(
            name: 'DEPLOY_TO_K8S',
            defaultValue: false,
            description: 'Deploy manifests and update images in Kubernetes'
        )
        string(
            name: 'DOCKER_REGISTRY',
            defaultValue: '',
            description: 'Optional registry prefix, e.g. 123456789012.dkr.ecr.us-east-1.amazonaws.com or dockerhub-user'
        )
        string(
            name: 'AWS_REGION',
            defaultValue: 'us-east-1',
            description: 'AWS region when pushing to Amazon ECR'
        )
    }

    environment {
        IMAGE_TAG = "${env.BUILD_NUMBER}"
        BACKEND_NAME = "student-backend"
        FRONTEND_NAME = "student-frontend"
        K8S_NAMESPACE = "student-app"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build Docker Images') {
            parallel {
                stage('Build Backend Image') {
                    steps {
                        sh """
                            docker build -t ${BACKEND_NAME}:${IMAGE_TAG} -t ${BACKEND_NAME}:latest ./backend
                        """
                    }
                }
                stage('Build Frontend Image') {
                    steps {
                        sh """
                            docker build -t ${FRONTEND_NAME}:${IMAGE_TAG} -t ${FRONTEND_NAME}:latest ./frontend
                        """
                    }
                }
            }
        }

        stage('Backend Unit Tests') {
            when {
                expression { return params.RUN_UNIT_TESTS }
            }
            steps {
                sh """
                    docker run --rm \
                      -v "\${WORKSPACE}/backend/tests:/app/tests:ro" \
                      ${BACKEND_NAME}:${IMAGE_TAG} \
                      pytest -v tests
                """
            }
        }

        stage('Push to Registry / AWS ECR') {
            when {
                expression { return params.PUSH_TO_REGISTRY && params.DOCKER_REGISTRY?.trim() }
            }
            steps {
                script {
                    def registry = params.DOCKER_REGISTRY.trim()
                    if (registry.contains('amazonaws.com')) {
                        sh """
                            aws ecr get-login-password --region ${params.AWS_REGION} | \
                              docker login --username AWS --password-stdin ${registry}
                        """
                    }
                    sh """
                        docker tag ${BACKEND_NAME}:${IMAGE_TAG} ${registry}/${BACKEND_NAME}:${IMAGE_TAG}
                        docker tag ${BACKEND_NAME}:latest ${registry}/${BACKEND_NAME}:latest
                        docker push ${registry}/${BACKEND_NAME}:${IMAGE_TAG}
                        docker push ${registry}/${BACKEND_NAME}:latest

                        docker tag ${FRONTEND_NAME}:${IMAGE_TAG} ${registry}/${FRONTEND_NAME}:${IMAGE_TAG}
                        docker tag ${FRONTEND_NAME}:latest ${registry}/${FRONTEND_NAME}:latest
                        docker push ${registry}/${FRONTEND_NAME}:${IMAGE_TAG}
                        docker push ${registry}/${FRONTEND_NAME}:latest
                    """
                }
            }
        }

        stage('Deploy to Kubernetes') {
            when {
                expression { return params.DEPLOY_TO_K8S }
            }
            steps {
                script {
                    def registryPrefix = params.DOCKER_REGISTRY?.trim() ? "${params.DOCKER_REGISTRY.trim()}/" : ""
                    sh """
                        kubectl apply -f k8s/namespace.yaml
                        kubectl apply -f k8s/configmap-secret.yaml
                        kubectl apply -f k8s/postgres.yaml
                        kubectl apply -f k8s/backend.yaml
                        kubectl apply -f k8s/frontend.yaml

                        kubectl -n ${K8S_NAMESPACE} set image deployment/backend backend=${registryPrefix}${BACKEND_NAME}:${IMAGE_TAG}
                        kubectl -n ${K8S_NAMESPACE} set image deployment/frontend frontend=${registryPrefix}${FRONTEND_NAME}:${IMAGE_TAG}

                        kubectl -n ${K8S_NAMESPACE} rollout status deployment/backend --timeout=120s
                        kubectl -n ${K8S_NAMESPACE} rollout status deployment/frontend --timeout=120s
                    """
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline finished with status: ${currentBuild.currentResult}"
        }
    }
}
