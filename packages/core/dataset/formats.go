package dataset

import (
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
)

func parseCOCO(data []byte) ([]map[string]any, error) {
	var document struct {
		Images []struct {
			ID       any    `json:"id"`
			FileName string `json:"file_name"`
			Width    int    `json:"width"`
			Height   int    `json:"height"`
		} `json:"images"`
		Annotations []struct {
			ID         any       `json:"id"`
			ImageID    any       `json:"image_id"`
			CategoryID any       `json:"category_id"`
			BBox       []float64 `json:"bbox"`
			Caption    string    `json:"caption"`
			Text       string    `json:"text"`
		} `json:"annotations"`
		Categories []struct {
			ID   any    `json:"id"`
			Name string `json:"name"`
		} `json:"categories"`
	}
	if err := json.Unmarshal(data, &document); err != nil {
		return nil, fmt.Errorf("parse COCO: %w", err)
	}
	if len(document.Images) == 0 {
		return nil, errorsNew("COCO dataset has no images")
	}
	categoryNames := make(map[string]string, len(document.Categories))
	for _, category := range document.Categories {
		categoryNames[fmt.Sprint(category.ID)] = category.Name
	}
	annotationsByImage := make(map[string][]map[string]any)
	textsByImage := make(map[string][]string)
	for _, annotation := range document.Annotations {
		imageID := fmt.Sprint(annotation.ImageID)
		text := strings.TrimSpace(annotation.Caption)
		if text == "" {
			text = strings.TrimSpace(annotation.Text)
		}
		if text == "" {
			text = categoryNames[fmt.Sprint(annotation.CategoryID)]
		}
		if text != "" {
			textsByImage[imageID] = append(textsByImage[imageID], text)
		}
		if len(annotation.BBox) == 4 {
			annotationsByImage[imageID] = append(annotationsByImage[imageID], map[string]any{
				"text":   text,
				"x":      annotation.BBox[0],
				"y":      annotation.BBox[1],
				"width":  annotation.BBox[2],
				"height": annotation.BBox[3],
			})
		}
	}
	records := make([]map[string]any, 0, len(document.Images))
	for _, image := range document.Images {
		imageID := fmt.Sprint(image.ID)
		record := map[string]any{
			"case_id":   "coco-" + imageID,
			"image_url": image.FileName,
		}
		if image.Width > 0 {
			record["image_width"] = image.Width
		}
		if image.Height > 0 {
			record["image_height"] = image.Height
		}
		if texts := textsByImage[imageID]; len(texts) > 0 {
			record["text"] = strings.Join(texts, "\n")
		}
		if boxes := annotationsByImage[imageID]; len(boxes) > 0 {
			record["boxes"] = boxes
		}
		records = append(records, record)
	}
	return records, nil
}

func parseLabelStudio(data []byte) ([]map[string]any, error) {
	var tasks []map[string]any
	if err := json.Unmarshal(data, &tasks); err != nil {
		return nil, fmt.Errorf("parse Label Studio: %w", err)
	}
	if len(tasks) == 0 {
		return nil, errorsNew("Label Studio dataset is empty")
	}
	records := make([]map[string]any, 0, len(tasks))
	for index, task := range tasks {
		record := make(map[string]any)
		if dataValue, ok := task["data"].(map[string]any); ok {
			for key, value := range dataValue {
				record[key] = value
				lower := strings.ToLower(key)
				if strings.Contains(lower, "image") && record["image_url"] == nil {
					record["image_url"] = value
				}
				if strings.Contains(lower, "audio") && record["audio_url"] == nil {
					record["audio_url"] = value
				}
			}
		}
		if id, ok := task["id"]; ok {
			record["case_id"] = fmt.Sprint(id)
		} else {
			record["case_id"] = fmt.Sprintf("label-studio-%d", index+1)
		}
		var boxes []map[string]any
		var texts []string
		var labels []string
		if annotations, ok := task["annotations"].([]any); ok {
			for _, annotationValue := range annotations {
				annotation, _ := annotationValue.(map[string]any)
				results, _ := annotation["result"].([]any)
				for _, resultValue := range results {
					result, _ := resultValue.(map[string]any)
					value, _ := result["value"].(map[string]any)
					if text := firstString(value["text"]); text != "" {
						texts = append(texts, text)
					}
					if label := firstString(value["choices"]); label != "" {
						labels = append(labels, label)
					}
					rect, _ := value["rectanglelabels"].([]any)
					if len(rect) > 0 {
						if label := firstString(rect); label != "" {
							labels = append(labels, label)
						}
					}
					if resultType, _ := result["type"].(string); resultType == "rectanglelabels" {
						boxes = append(boxes, map[string]any{
							"x":      firstNumber(value["x"]),
							"y":      firstNumber(value["y"]),
							"width":  firstNumber(value["width"]),
							"height": firstNumber(value["height"]),
							"text":   firstString(value["text"]),
						})
					}
				}
			}
		}
		if len(texts) > 0 {
			record["text"] = strings.Join(texts, "\n")
		}
		if len(labels) > 0 {
			record["label"] = labels[0]
		}
		if len(boxes) > 0 {
			record["boxes"] = boxes
		}
		records = append(records, record)
	}
	return records, nil
}

func parseSRT(data []byte) ([]map[string]any, error) {
	return parseSubtitle(string(data), false)
}

func parseVTT(data []byte) ([]map[string]any, error) {
	return parseSubtitle(string(data), true)
}

func parseSubtitle(content string, webVTT bool) ([]map[string]any, error) {
	content = strings.ReplaceAll(content, "\r\n", "\n")
	content = strings.ReplaceAll(content, "\r", "\n")
	blocks := strings.Split(content, "\n\n")
	records := make([]map[string]any, 0, len(blocks))
	for _, block := range blocks {
		lines := strings.Split(strings.TrimSpace(block), "\n")
		if len(lines) == 0 {
			continue
		}
		timeIndex := -1
		for index, line := range lines {
			if strings.Contains(line, "-->") {
				timeIndex = index
				break
			}
		}
		if timeIndex < 0 {
			continue
		}
		if webVTT && strings.Contains(strings.ToUpper(lines[timeIndex]), "WEBVTT") {
			continue
		}
		parts := strings.Split(lines[timeIndex], "-->")
		if len(parts) != 2 {
			continue
		}
		start, err := parseSubtitleTime(strings.TrimSpace(parts[0]))
		if err != nil {
			return nil, err
		}
		endFields := strings.Fields(strings.TrimSpace(parts[1]))
		if len(endFields) == 0 {
			return nil, errorsNew("subtitle cue has an empty end timestamp")
		}
		end, err := parseSubtitleTime(endFields[0])
		if err != nil {
			return nil, err
		}
		text := strings.TrimSpace(strings.Join(lines[timeIndex+1:], "\n"))
		if text == "" {
			continue
		}
		records = append(records, map[string]any{
			"case_id":       fmt.Sprintf("segment-%d", len(records)+1),
			"text":          text,
			"start_seconds": start,
			"end_seconds":   end,
		})
	}
	if len(records) == 0 {
		return nil, errorsNew("subtitle dataset has no timed segments")
	}
	return records, nil
}

func parseSubtitleTime(value string) (float64, error) {
	value = strings.ReplaceAll(strings.TrimSpace(value), ",", ".")
	parts := strings.Split(value, ":")
	if len(parts) == 2 {
		parts = append([]string{"0"}, parts...)
	}
	if len(parts) != 3 {
		return 0, fmt.Errorf("invalid subtitle timestamp %q", value)
	}
	hours, err := strconv.ParseFloat(parts[0], 64)
	if err != nil {
		return 0, err
	}
	minutes, err := strconv.ParseFloat(parts[1], 64)
	if err != nil {
		return 0, err
	}
	seconds, err := strconv.ParseFloat(parts[2], 64)
	if err != nil {
		return 0, err
	}
	return hours*3600 + minutes*60 + seconds, nil
}

func firstString(value any) string {
	switch typed := value.(type) {
	case string:
		return strings.TrimSpace(typed)
	case []any:
		for _, item := range typed {
			if result := firstString(item); result != "" {
				return result
			}
		}
	}
	return ""
}

func firstNumber(value any) float64 {
	switch typed := value.(type) {
	case float64:
		return typed
	case int:
		return float64(typed)
	case json.Number:
		parsed, _ := typed.Float64()
		return parsed
	case []any:
		for _, item := range typed {
			return firstNumber(item)
		}
	}
	return 0
}

func errorsNew(message string) error {
	return fmt.Errorf("%s", message)
}
