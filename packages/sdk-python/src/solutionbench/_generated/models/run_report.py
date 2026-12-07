from __future__ import annotations

import datetime
from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, TypeVar

from attrs import define as _attrs_define
from attrs import field as _attrs_field

if TYPE_CHECKING:
    from ..models.dataset_version import DatasetVersion
    from ..models.metric_confidence_interval import MetricConfidenceInterval
    from ..models.metric_result import MetricResult
    from ..models.review_report import ReviewReport
    from ..models.run import Run
    from ..models.run_report_case_results_item import RunReportCaseResultsItem
    from ..models.solution import Solution
    from ..models.task import Task


T = TypeVar("T", bound="RunReport")


@_attrs_define
class RunReport:
    """
    Attributes:
        api_version (str):
        case_results (list[RunReportCaseResultsItem]):
        confidence_intervals (list[MetricConfidenceInterval]):
        dataset_version (DatasetVersion):
        generated_at (datetime.datetime):
        metrics (list[MetricResult]):
        reviews (list[ReviewReport]):
        run (Run):
        solution (Solution):
        task (Task):
    """

    api_version: str
    case_results: list[RunReportCaseResultsItem]
    confidence_intervals: list[MetricConfidenceInterval]
    dataset_version: DatasetVersion
    generated_at: datetime.datetime
    metrics: list[MetricResult]
    reviews: list[ReviewReport]
    run: Run
    solution: Solution
    task: Task
    additional_properties: dict[str, Any] = _attrs_field(init=False, factory=dict)

    def to_dict(self) -> dict[str, Any]:
        api_version = self.api_version

        case_results = []
        for case_results_item_data in self.case_results:
            case_results_item = case_results_item_data.to_dict()
            case_results.append(case_results_item)

        confidence_intervals = []
        for confidence_intervals_item_data in self.confidence_intervals:
            confidence_intervals_item = confidence_intervals_item_data.to_dict()
            confidence_intervals.append(confidence_intervals_item)

        dataset_version = self.dataset_version.to_dict()

        generated_at = self.generated_at.isoformat()

        metrics = []
        for metrics_item_data in self.metrics:
            metrics_item = metrics_item_data.to_dict()
            metrics.append(metrics_item)

        reviews = []
        for reviews_item_data in self.reviews:
            reviews_item = reviews_item_data.to_dict()
            reviews.append(reviews_item)

        run = self.run.to_dict()

        solution = self.solution.to_dict()

        task = self.task.to_dict()

        field_dict: dict[str, Any] = {}
        field_dict.update(self.additional_properties)
        field_dict.update(
            {
                "api_version": api_version,
                "case_results": case_results,
                "confidence_intervals": confidence_intervals,
                "dataset_version": dataset_version,
                "generated_at": generated_at,
                "metrics": metrics,
                "reviews": reviews,
                "run": run,
                "solution": solution,
                "task": task,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls: type[T], src_dict: Mapping[str, Any]) -> T:
        from ..models.dataset_version import DatasetVersion  # noqa: PLC0415
        from ..models.metric_confidence_interval import MetricConfidenceInterval  # noqa: PLC0415
        from ..models.metric_result import MetricResult  # noqa: PLC0415
        from ..models.review_report import ReviewReport  # noqa: PLC0415
        from ..models.run import Run  # noqa: PLC0415
        from ..models.run_report_case_results_item import RunReportCaseResultsItem  # noqa: PLC0415
        from ..models.solution import Solution  # noqa: PLC0415
        from ..models.task import Task  # noqa: PLC0415

        d = dict(src_dict)
        api_version = d.pop("api_version")

        case_results = []
        _case_results = d.pop("case_results")
        for case_results_item_data in _case_results:
            case_results_item = RunReportCaseResultsItem.from_dict(case_results_item_data)

            case_results.append(case_results_item)

        confidence_intervals = []
        _confidence_intervals = d.pop("confidence_intervals")
        for confidence_intervals_item_data in _confidence_intervals:
            confidence_intervals_item = MetricConfidenceInterval.from_dict(
                confidence_intervals_item_data
            )

            confidence_intervals.append(confidence_intervals_item)

        dataset_version = DatasetVersion.from_dict(d.pop("dataset_version"))

        generated_at = datetime.datetime.fromisoformat(d.pop("generated_at"))

        metrics = []
        _metrics = d.pop("metrics")
        for metrics_item_data in _metrics:
            metrics_item = MetricResult.from_dict(metrics_item_data)

            metrics.append(metrics_item)

        reviews = []
        _reviews = d.pop("reviews")
        for reviews_item_data in _reviews:
            reviews_item = ReviewReport.from_dict(reviews_item_data)

            reviews.append(reviews_item)

        run = Run.from_dict(d.pop("run"))

        solution = Solution.from_dict(d.pop("solution"))

        task = Task.from_dict(d.pop("task"))

        run_report = cls(
            api_version=api_version,
            case_results=case_results,
            confidence_intervals=confidence_intervals,
            dataset_version=dataset_version,
            generated_at=generated_at,
            metrics=metrics,
            reviews=reviews,
            run=run,
            solution=solution,
            task=task,
        )

        run_report.additional_properties = d
        return run_report

    @property
    def additional_keys(self) -> list[str]:
        return list(self.additional_properties.keys())

    def __getitem__(self, key: str) -> Any:
        return self.additional_properties[key]

    def __setitem__(self, key: str, value: Any) -> None:
        self.additional_properties[key] = value

    def __delitem__(self, key: str) -> None:
        del self.additional_properties[key]

    def __contains__(self, key: str) -> bool:
        return key in self.additional_properties
