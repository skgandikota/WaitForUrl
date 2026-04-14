# WaitForUrl GitHub Action

Poll a URL until it returns the expected HTTP status or response body content. Perfect for deploy-then-verify pipelines.

## Inputs

| Input              | Required | Default | Description |
|--------------------|----------|---------|-------------|
| `url`              | **Yes**  | —       | The URL to poll |
| `expected_status`  | No       | `200`   | Expected HTTP status code |
| `expected_body`    | No       | —       | Substring that must appear in response body |
| `method`           | No       | `GET`   | HTTP method for polling |
| `headers`          | No       | `{}`    | JSON string of request headers |
| `interval`         | No       | `5`     | Polling interval in seconds |
| `timeout`          | No       | `120`   | Maximum wait time in seconds |
| `follow_redirect`  | No       | `true`  | Whether to follow redirects |

## Outputs

| Output         | Description |
|----------------|-------------|
| `status`       | Final HTTP status code |
| `body`         | Final response body |
| `time_elapsed` | Seconds elapsed until success or timeout |
| `attempts`     | Number of polling attempts |
| `success`      | `true` if condition was met, `false` if timed out |

## Examples

### Wait for deployment to be healthy

```yaml
- name: Deploy app
  run: ./deploy.sh

- name: Wait for app to be ready
  uses: skgandikota/WaitForUrl@v1
  with:
    url: "https://myapp.example.com/health"
    expected_status: "200"
    expected_body: '"status":"ok"'
    interval: "10"
    timeout: "300"
```

### Wait for webhook processing

```yaml
- name: Trigger webhook
  uses: skgandikota/FetchUrl@v2
  with:
    url: "https://api.example.com/webhook"
    method: POST
    body: '{"event": "deploy"}'

- name: Wait for result
  id: wait
  uses: skgandikota/WaitForUrl@v1
  with:
    url: "https://api.example.com/webhook/status"
    expected_body: '"complete"'
    timeout: "60"

- run: echo "Completed in ${{ steps.wait.outputs.time_elapsed }}s after ${{ steps.wait.outputs.attempts }} attempts"
```

## License

MIT
